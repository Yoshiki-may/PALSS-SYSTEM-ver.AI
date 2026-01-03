import { useMemo, useState } from 'react';
import { getSupabaseClient } from '../utils/supabase';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function HearingPortalPage() {
  const { token, legacyClientId } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      token: params.get('token') || '',
      legacyClientId: params.get('clientId') || '',
    };
  }, []);

  const [notes, setNotes] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const isLegacy = legacyClientId.length > 0;
  const isMissingToken = token.length === 0;

  const handleSubmit = async () => {
    if (isLegacy || isMissingToken || submitState === 'submitting') {
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setSubmitState('error');
      setSubmitMessage('送信に失敗しました。後ほど再度お試しください。');
      return;
    }

    setSubmitState('submitting');
    setSubmitMessage('');

    const { error } = await supabase.functions.invoke('ai-hearing-submit', {
      body: {
        token,
        payload: {
          notes,
        },
      },
    });

    if (error) {
      console.error('[HearingPortalPage] submit failed:', error);
      setSubmitState('error');
      setSubmitMessage('送信に失敗しました。URLの有効期限切れ、または再発行済みの可能性があります。');
      return;
    }

    setSubmitState('success');
    setSubmitMessage('送信が完了しました。ご協力ありがとうございました。');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="bg-card rounded-2xl border border-border p-8 max-w-2xl w-full space-y-6">
        <div>
          <h1 className="text-2xl text-foreground font-semibold">PALSS AI ヒアリング</h1>
          <p className="text-sm text-muted-foreground mt-2">
            こちらのフォームは1回のみ送信できます。送信後の修正はできません。
          </p>
        </div>

        {(isLegacy || isMissingToken) && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            URLが無効です。新しいリンクの再発行をご依頼ください。
          </div>
        )}

        {!isLegacy && !isMissingToken && (
          <>
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">ヒアリング回答</label>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={8}
                className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground"
                placeholder="ヒアリング内容をご記入ください。"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitState === 'submitting'}
              className="w-full rounded-xl bg-primary text-primary-foreground py-3 text-sm font-medium transition-opacity disabled:opacity-60"
            >
              {submitState === 'submitting' ? '送信中...' : '送信する'}
            </button>
          </>
        )}

        {submitMessage && (
          <div
            className={`rounded-lg border p-4 text-sm ${
              submitState === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600'
                : 'border-destructive/30 bg-destructive/5 text-destructive'
            }`}
          >
            {submitMessage}
          </div>
        )}
      </div>
    </div>
  );
}
