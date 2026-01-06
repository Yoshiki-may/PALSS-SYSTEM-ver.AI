# WIRING_SSOT_GUIDE
Last updated: 2025-12-31

## 正本ルール
- DataMode: `src/utils/supabase.ts` の `getDataMode()` が唯一の入口
- Supabase優先: `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` が揃っている場合は常に `supabase`
- members正本: Supabaseモードのrole/profileは `members` テーブル
- invitedUsers: mock専用（Supabaseモードでは無効化）

## Clients配線
- 一覧/詳細/作成は `src/utils/clientData.ts` 経由で統一
- SupabaseモードではRepositoryから取得し、LocalStorageはキャッシュ用途
- 作成後はキャッシュ更新 + `client-added` イベントで一覧を更新

## Logout順序
1) Supabaseモード: `signOut()` 実行
2) App stateクリア（isLoggedIn, userRole, selectedClientId）
3) 初期ビューへ戻す（sales/home）

## 配線トレース
- `VITE_WIRING_TRACE=1` を設定すると、配線ログが console に出力される
- 入口: `src/modules/debug/wiringTrace.ts`
