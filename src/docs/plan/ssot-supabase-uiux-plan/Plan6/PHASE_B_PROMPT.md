# PHASE_B_PROMPT.md — Codex用：Phase B（RLS本番寄せ）を一貫して完了するプロンプト
あなたはPALSS SYSTEMのSupabase RLS設計のプロです。Phase B（RLS本番寄せ）を完了してください。

## 入力（参照）
- `PHASE_B_PLAN.md` の権限要件（Sales/Direction/Support）
- 前提：members.id = auth.uid()、members.role = member_role、members.org_id NOT NULL

## 絶対条件
- UI/UX変更禁止
- Figma参照禁止
- RLSはDBで担保（UIで隠すのではなく、DBで拒否）
- client_events は append-only（insertのみ）
- 必ず REPORT（日本語）＋git diff＋検証手順/結果＋触ったファイル一覧を出す

## やること（順番固定）
### Step B-1: RLS SQLを作る（members/orgs/clients/client_events）
1) members:
   - authenticated: select own row（auth.uid()=id）
   - support: select all
2) orgs:
   - support: select all
   - sales/direction: select own org only（members.org_id）
3) clients:
   - SELECT：support全件 / sales org一致 / direction 任命一致
   - INSERT：support可 / salesは org_id一致 かつ sales_rep_id=auth.uid を強制 / direction不可
   - UPDATE：support可 / salesは org一致（with checkでorg逸脱禁止）/ directionは任命一致（with checkで任命維持）
   - DELETE：基本作らず全禁止（必要ならsupportだけ）
4) client_events:
   - SELECT：clientsと同じ可視性条件
   - INSERT：actor_id=auth.uid()、org_id=client.org_id、かつ本人がそのclientを閲覧できる条件
   - UPDATE/DELETE：ポリシー作らない（禁止）
5) append-onlyトリガー（推奨）：
   - client_events への UPDATE/DELETE を例外で拒否するトリガーSQLを用意

### Step B-2: docsにSQLを追記（必須）
- `src/docs/implementation/supabase/DB_MIGRATIONS_SSOT_GATE.md` に Phase B（RLS）セクションを追加
  - 適用順（members→orgs→clients→client_events→trigger）
  - 既存ポリシーがある場合の drop policy も含める（衝突防止）
  - 注意点（適用後にアプリが見えなくなる場合の切り分け）

### Step B-3: REPORT — Phase B（日本語）作成
- 目的（本番寄せ権限）
- SQL適用順
- ロール別の期待挙動（Support/Sales/Direction）
- 検証手順（アプリでのログインテスト＋SQLの確認）
- リスク＆ロールバック手順

## 出力（必須）
- REPORT — Phase B（日本語）
- git diff（省略禁止）
- 触ったファイル一覧

開始してください（SQLはdocsにまとめ、適用手順を明確化すること）。
