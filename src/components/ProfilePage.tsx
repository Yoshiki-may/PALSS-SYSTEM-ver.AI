import { useState } from 'react';
import { getCurrentAuthUser } from '../utils/auth';
import { updateMemberProfile, syncProfileToAppState, type UserProfile, formatDisplayName } from '../utils/userProfile';

interface ProfilePageProps {
  profile: UserProfile;
  onUpdated: (profile: UserProfile) => void;
  onBack: () => void;
}

export function ProfilePage({ profile, onUpdated, onBack }: ProfilePageProps) {
  const [displayName, setDisplayName] = useState(formatDisplayName(profile.displayName, profile.email));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setError(null);
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError('表示名を入力してください。');
      return;
    }

    const authUser = getCurrentAuthUser();
    if (!authUser) {
      setError('認証情報が取得できません。再ログインしてください。');
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateMemberProfile(authUser.id, {
        displayName: trimmedName,
      });

      if (!result.success || !result.profile) {
        setError(result.error || 'プロフィール更新に失敗しました。');
        return;
      }

      syncProfileToAppState(result.profile);
      onUpdated(result.profile);
    } catch (err: any) {
      setError(err?.message || 'プロフィール更新に失敗しました。');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-card border border-border rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl text-foreground">プロフィール</h1>
            <p className="text-sm text-muted-foreground mt-1">表示名を更新できます。</p>
          </div>
          <button
            onClick={onBack}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            戻る
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground block mb-2">メールアドレス</label>
            <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
              {profile.email}
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground block mb-2">表示名</label>
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          {error && <div className="text-sm text-destructive">{error}</div>}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full rounded-lg bg-primary text-primary-foreground py-2 text-sm font-semibold hover:bg-primary/90 disabled:opacity-60"
          >
            {isSaving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}
