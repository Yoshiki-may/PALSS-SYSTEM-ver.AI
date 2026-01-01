# REPORT — Phase B（RLS本番寄せ）

## 目的
- Sales/Direction/Support の本番寄せ権限を DB RLS で担保する
- client_events を append-only に固定する（insertのみ）

## 適用SQLの順序
1) members RLS（自分の行 + support全件）
2) orgs RLS（support全件 / 自分のorg）
3) clients RLS（Support/Sales/Direction）
4) client_events RLS（可視性一致 + insert制約）
5) append-onlyトリガー（UPDATE/DELETE拒否）

## 期待挙動（ロール別）
- Support: 全clientsの閲覧/作成/更新が可能
- Sales: 自分orgのclientsのみ閲覧/作成/更新が可能
- Direction: 任命済みのclientsのみ閲覧/更新が可能（direction_rep_id = auth.uid）
- client_events: insertのみ成功、update/deleteは拒否

## 検証手順
- `PHASE_B_VERIFICATION.md` の B1〜B6 を順に実行
- SQL Editorでポリシー一覧を確認
- アプリで Support/Sales/Direction それぞれの可視性と操作可否を確認

## リスクとロールバック
- リスク: 既存のRLSポリシー名と衝突すると意図せず上書きされる
- ロールバック: 本SQLの create policy を drop policy で除去し、必要に応じて RLS disable を実行

## 検証結果
- 未実行（アプリログイン検証/SQL適用は環境外のため）
