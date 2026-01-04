import { useState } from 'react';
import { getCurrentAuthUser } from '../utils/auth';
import { getSupabaseClient } from '../utils/supabase';
import { toast } from './ui/Toast';
import { updateMemberProfile, syncProfileToAppState, type UserProfile } from '../utils/userProfile';

interface OnboardingPageProps {
  onCompleted: (profile: UserProfile) => void;
}

export function OnboardingPage({ onCompleted }: OnboardingPageProps) {
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showResetOption, setShowResetOption] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError('表示名を入力してください。');
      return;
    }

    if (!password || !confirm) {
      setError('新しいパスワードと確認を入力してください。');
      return;
    }

    if (password !== confirm) {
      setError('パスワードが一致しません。');
      return;
    }

    const authUser = getCurrentAuthUser();
    if (!authUser) {
      setError('認証情報が取得できません。再ログインしてください。');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabaseが設定されていません。');
      return;
    }

    setIsSaving(true);
    try {
      const passwordResult = await supabase.auth.updateUser({ password });
      if (passwordResult.error) {
        setError(passwordResult.error.message);
        setShowResetOption(true);
        return;
      }

      const profileResult = await updateMemberProfile(authUser.id, {
        displayName: trimmedName,
        mustChangePassword: false,
        profileCompletedAt: new Date().toISOString(),
      });

      if (!profileResult.success || !profileResult.profile) {
        setError(profileResult.error || 'プロフィール更新に失敗しました。');
        return;
      }

      syncProfileToAppState(profileResult.profile);
      onCompleted(profileResult.profile);
    } catch (err: any) {
      setError(err?.message || 'オンボーディングに失敗しました。');
      setShowResetOption(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendReset = async () => {
    const authUser = getCurrentAuthUser();
    if (!authUser?.email) {
      setError('メールアドレスが取得できません。管理者にご連絡ください。');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError('Supabaseが設定されていません。');
      return;
    }

    setIsSendingReset(true);
    setError(null);
    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(authUser.email, { redirectTo });
      if (resetError) {
        setError(resetError.message);
        return;
      }
      toast.success('パスワード設定メールを送信しました。');
    } catch (err: any) {
      setError(err?.message || 'パスワード設定メールの送信に失敗しました。');
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-8 shadow-xl">
        <h1 className="text-xl text-foreground mb-2">初回設定</h1>
        <p className="text-sm text-muted-foreground mb-6">
          表示名の設定とパスワード変更を完了してください。
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground block mb-2">表示名（必須）</label>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="例: 山崎 太郎"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground block mb-2">新しいパスワード</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground block mb-2">新しいパスワード（確認）</label>
            <input
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          {error && <div className="text-sm text-destructive">{error}</div>}
          {showResetOption && (
            <button
              type="button"
              onClick={handleSendReset}
              disabled={isSendingReset}
              className="w-full rounded-lg border border-border bg-background py-2 text-sm text-foreground hover:bg-accent disabled:opacity-60"
            >
              {isSendingReset ? '送信中...' : 'パスワード設定メールを送る（Reset）'}
            </button>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-lg bg-primary text-primary-foreground py-2 text-sm font-semibold hover:bg-primary/90 disabled:opacity-60"
          >
            {isSaving ? '更新中...' : '設定を完了'}
          </button>
        </form>
      </div>
    </div>
  );
}
