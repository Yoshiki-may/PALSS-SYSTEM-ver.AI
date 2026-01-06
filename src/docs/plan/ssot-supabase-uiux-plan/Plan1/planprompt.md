# PROMPT.md — Step 1〜5 を一気に実行させる俯瞰プロンプト（Codex/Cursor貼り付け用）

あなたは現状分析〜リファクタリングのプロです。`PLAN.md`（Step 1〜5）に従って、**順番を変えずに** Step 1→2→3→4→5 を実装してください。  
目的は「**Supabase config が存在するなら必ず Supabase で動く**」状態の固定と、mock/ローカル復元/固定招待チェック混在の根絶です。

## 絶対条件（守れないなら実装を止めて理由を出す）
- UI/UXは変更しない（見た目・導線・文言は原則維持）
- Figma由来データは参照しない（コードのみ）
- mock運用は維持（Supabase config が無い環境では従来通りmock）
- Supabase運用時の role/プロフィール正本は `members` に固定（users/profiles混在を解消 or 1箇所に封じ込め）
- Stepごとに必ず **「修正レポート＋git diff＋検証結果＋触ったファイル一覧」** を出す（これがDone条件）

## 実行手順（必須）
1) まず `rg` で DataMode/mock/localStorage/invitedUsers/getCurrentUser/mockDatabase/supabase/VITE_SUPABASE/profiles/users/members を探索し、該当ファイルを把握する（報告に含める）
2) Step 1：DataMode判定とSupabase初期化を“唯一の入口”に集約し、Supabase config があるなら必ずSupabaseになるようにする（localStorage残骸mockを無視してSupabase優先）
3) Step 2：LoginModal の invitedUsers（固定招待）チェックを **Supabaseモードではスキップ**、mockモードでは維持
4) Step 3：アプリの認証状態を **Supabase session 起点**に修正し、`members.role` を取得して stateへ反映（mockモードは従来互換）
5) Step 4：Landing/初期化で走る mock初期化/開発UI を **mockモードのみに限定**（Supabaseモードでは一切走らせない）
6) Step 5：users/profiles/members混在を整理し、認証/ガード/role参照は `members` 正本へ統一（残るなら互換層1箇所へ封じる）。最小doc（`docs/architecture/AUTH_SUPABASE_ROLE_SSOT.md` など）を追加する

## 検証（各Stepで必須）
- Supabase configあり：ログイン→role反映→リロード保持→ログアウトでクリア
- localStorageに古いmock値があっても Supabase configありなら Supabaseになる
- Supabase configなし：mockとして従来通り動く
- TypeScript build が通る

## 出力フォーマット（Stepごとに繰り返す）
- `REPORT — Step N`（目的/変更点/影響範囲/検証/リスク/次）
- `git diff`（省略禁止）
- 触ったファイル一覧
- 検証結果（手順と結果）

以上を満たす形で、Step 1〜5を **一度に** 実行してください。
