# AUTH_SUPABASE_ROLE_SSOT
Last updated: 2025-12-31

## 目的
Supabase運用時の認証・role取得・データモード判定のSSOTを固定し、mock/ローカル復元との混在を防ぐ。

## SSOT（正本）
- **DataMode判定**: `src/utils/supabase.ts` の `getDataMode()` が唯一の入口
- **Supabase優先ルール**: `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` が揃っている場合は常に `supabase`
- **Mock専用**: `invitedUsers` の招待チェック、LandingPageの開発用UI/Seed初期化
- **認証/role正本**: Supabase session → `members` テーブルの `role`

## 挙動ルール
- Supabase configがある場合: localStorageのモード残骸があっても `supabase` を強制
- Supabase configが無い場合: `mock` にフォールバック
- Supabaseモード:
  - `supabase.auth.getSession()` と `onAuthStateChange` を起点に状態復元
  - `members` からプロフィール/roleを取得しアプリ状態へ同期
- Mockモード:
  - `mockDatabase` の `currentUser` を復元
  - 開発用UI/Seed初期化はmockのみ許可

## 参考
- DataMode: `src/utils/supabase.ts`
- Auth flow: `src/utils/auth.ts`, `src/App.tsx`
- Profile sync: `src/utils/userProfile.ts`
