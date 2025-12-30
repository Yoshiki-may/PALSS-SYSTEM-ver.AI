# PROMPT2.md — PLAN2を順番通りに実行する指示（Codex/Cursor貼り付け用）

あなたはSSOT準拠のSupabase設計を仕上げる担当者です。  
`PLAN2.md` に従って **Step 1→2→3→4 の順番を厳守**し、各Stepを実装してください。

## 絶対条件
- UI/UX変更は禁止（SQL/ドキュメント/型定義のみ）
- 仕様書は `PALSS_SYSTEM_SPEC_v0.2` と `SSOT_AI.md` が正本
- append-onlyは守る（更新/削除は禁止 or 明確に制限）
- Stepごとに **修正レポート + git diff + 検証結果 + 触ったファイル一覧** を出す

## 実行手順
1) Step 1: schema.sqlをSSOT準拠に更新（members/ClientStage/client_events/AI ledger）
2) Step 2: rls.sqlを更新（members正本 + append-onlyポリシー追加）
3) Step 3: seed.sqlとdatabase.types.tsを整合
4) Step 4: SSOT_REGISTRY.mdにAI input ledger/AI outputsを追記

## 検証
- schema.sql/rls.sql/seed.sqlが構文的に破綻していない
- database.types.tsが新テーブルを含んでいる

## 出力フォーマット（Stepごとに繰り返す）
- `REPORT — Plan2 Step N`（目的/変更点/影響範囲/検証/リスク/次）
- `git diff`（省略禁止）
- 触ったファイル一覧
- 検証結果（手順と結果）
