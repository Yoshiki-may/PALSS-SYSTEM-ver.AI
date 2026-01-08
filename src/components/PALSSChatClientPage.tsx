import { useMemo, useState } from 'react';
import { getSupabaseClient } from '../utils/supabase';
import { PALSSChat } from './PALSSChat';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function PALSSChatClientPage() {
  const { token, legacyClientId } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      token: params.get('token') || '',
      legacyClientId: params.get('clientId') || '',
    };
  }, []);
  const baseUrl = (import.meta.env.VITE_N8N_BASE_URL ?? 'https://n8n.3.114.125.86.nip.io').replace(/\/+$/, '');

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [respondentName, setRespondentName] = useState('');
  const [respondentEmail, setRespondentEmail] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const isLegacy = legacyClientId.length > 0;
  const isMissingToken = token.length === 0;
  const hasUserMessage = messages.some((message) => message.role === 'user');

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
        respondent: {
          name: respondentName,
          email: respondentEmail,
        },
        payload: {
          v: 1,
          kind: 'palss-chat',
          messages,
        },
      },
    });

    if (error) {
      console.error('[PALSSChatClientPage] submit failed:', error.message ?? error);
      setSubmitState('error');
      setSubmitMessage('送信に失敗しました。URLの有効期限切れ、または再発行済みの可能性があります。');
      return;
    }

    setSubmitState('success');
    setSubmitMessage('送信が完了しました。ご協力ありがとうございました。');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6">
          <h1 className="text-2xl text-foreground font-semibold">PALSS AI 要求定義チャット</h1>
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
            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <div>
                <label className="text-sm text-muted-foreground">ご担当者名（任意）</label>
                <input
                  value={respondentName}
                  onChange={(event) => setRespondentName(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
                  placeholder="山田 太郎"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">メールアドレス（任意）</label>
                <input
                  value={respondentEmail}
                  onChange={(event) => setRespondentEmail(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
                  placeholder="example@company.com"
                />
              </div>
            </div>

            <PALSSChat
              token={token}
              baseUrl={baseUrl}
              onMessagesChange={setMessages}
              footer={
                <button
                  onClick={handleSubmit}
                  disabled={!hasUserMessage || submitState === 'submitting' || submitState === 'success'}
                  className="w-full rounded-xl bg-primary text-primary-foreground py-3 text-sm font-medium transition-opacity disabled:opacity-60"
                >
                  {submitState === 'submitting' ? '送信中...' : submitState === 'success' ? '送信完了' : '送信する'}
                </button>
              }
            />
          </>
        )}

        {submitMessage && (
          <div
            className={`mt-6 rounded-lg border p-4 text-sm ${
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
