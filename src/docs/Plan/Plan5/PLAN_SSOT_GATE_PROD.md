# PLAN_SSOT_GATE_PROD.md — SSOTゲート本番寄せ 一気通貫プラン（Sales/Direction/Support権限 + SSOTイベント + 再発防止）
Date: 2025-12-31  
Target: PALSS SYSTEM（React + Vite / Supabase）  
Goal: 「新規クライアント追加＝SSOTゲート」を **本番寄せ**で完成させる。  
- Sales：自分の org のみ閲覧/作成/更新（原則）  
- Direction：Salesから任命されたクライアントのみ閲覧/更新（任命＝direction_rep_id付与）  
- Support：全クライアント閲覧/更新（管理者）  
そして、作成・ステージ変更などの操作は **必ず client_events（append-only）** に記録され、PGRST204（列不足）等の再発も防ぐ。  
Constraints: UI/UX不変、Figma参照禁止、白画面禁止、SSOTはSupabase正本、LocalStorageはキャッシュ（壊れても再生成）

---

## 0. 事前状況（前提）
- Supabase Authログインが動作
- `members` に id=auth.users.id、role、org_id が入っている（Sales/Support/Directionユーザー）
- `orgs` テーブルが存在し、members.org_id が参照できる
- `clients` は取得でき、`org_id` / `sales_rep_id` / `stage` が存在し始めている
- 新規クライアント追加は RLS/カラム不足を解消して動作し始めている

---

## 1. 完成状態（受け入れ基準）
### 1.1 認可（本番寄せ）
- Salesは **members.org_id と同じ org_id の clients のみ** Select/Insert/Update可能
- Directionは **direction_rep_id = auth.uid()** の clients のみ Select/Update可能
- Supportは **全 clients** Select/Update/Insert可能（管理者）

### 1.2 SSOTゲート（Create）
- Salesが新規クライアント作成すると
  - `clients` に row が作られ（org_id, sales_rep_id, stage 必須）
  - UI一覧へ即反映（差分pull待ちにしない）
  - `client_events` に `client-created` が append-only で残る

### 1.3 SSOT遷移（Stage change）
- ステージ変更は clients 更新だけで終わらず
  - `client_events` に `stage-changed` が必ず append-only で残る
- Direction任命（salesがdirection_rep_idを付与）もイベントが残る

### 1.4 再発防止（PGRST204・RLS・クラッシュ）
- create/update payload は DBスキーマに合わせて整形（未知キー送信禁止 or 事前ホワイトリスト）
- RLS違反・列不足・型不一致などは **UI白画面にせず** エラーとして可視（最小通知＋console）
- LocalStorageに欠損レコードが混入しても正規化・移行でクラッシュしない

---

## 2. 実行フェーズ（順番固定）
### Phase A — DBスキーマ整備（必須カラム・イベント基盤）
A1) `clients` 必須カラムの確認と不足追加  
- org_id, sales_rep_id, direction_rep_id, stage, industry などの存在確認  
A2) `client_events` の整備（append-only）
- event_type / actor_id / org_id / client_id / payload / created_at  
A3) `members` と role / org_id の整合（既にある前提だがNULL禁止の方向に寄せる）

**Done(A)**: DBが本番寄せの契約を満たす（列不足でPGRST204が出ない）

---

### Phase B — RLS（本番寄せ）を設計・適用（Sales/Direction/Support）
B1) clients の SELECT ポリシー
- Support：全件可
- Sales：org一致のみ可
- Direction：direction_rep_id一致のみ可（org一致でも良いが最低限は任命済みのみ）
B2) clients の INSERT ポリシー
- Sales：org_idが自分のmembers.org_idと一致する場合のみ
- Support：全件可
- Direction：原則insert不可（必要なら別途）
B3) clients の UPDATE ポリシー
- Support：全件可
- Sales：自分orgかつ sales_rep_idが自分（または自分orgなら可、要件次第）
- Direction：direction_rep_id一致のみ可（任命済みのみ）
B4) client_events の INSERT ポリシー（append-only）
- 認証済みユーザーが「見えているclient」に対して insert できる
- UPDATE/DELETEは禁止

**Done(B)**: 本番寄せの認可で create/list/update が成立

---

### Phase C — コード側：SSOTゲート（create）の一貫性
C1) createClient の単一入口化（Repository/Usecase）
- members.org_id と auth.uid を必須
- DBは snake_case で insert（org_id, sales_rep_id, stage, industry…）
C2) insert成功後、一覧キャッシュ/ストアへ即反映（差分pull依存しない）
C3) create成功後、client_events に `client-created` を必ず insert

**Done(C)**: Salesで作成 → 即一覧反映 → リロード後も残る → eventsに残る

---

### Phase D — コード側：ステージ変更 & 任命のSSOT化（events必須）
D1) stage変更は clients更新＋client_events追記をセットで実行
D2) Direction任命（direction_rep_idセット）も events に残す
D3) 失敗は握りつぶさず、UI最小通知＋console詳細

**Done(D)**: 変更が必ずSSOTに残り、監査（append-only）ができる

---

### Phase E — 再発防止（PGRST204 & payload整形 & docs）
E1) DBスキーマに合わないキーを送らない（ホワイトリストで整形）
- create/update payload を `clients` 許可カラムのみで送信
E2) docsへSQLと運用を整理（本番寄せのSSOTゲート手順）
- DB migrations（追加した列/テーブル）
- RLSポリシー
- SSOTゲートの操作（create/stage/assign）
E3) `GLOBAL_STABILITY report` と SSOTゲートレポート更新

**Done(E)**: 次に列不足やRLSで詰まっても復旧可能＆再発が激減

---

## 3. 最終E2Eチェック（必須）
- Supportでログイン：全clientsが見える、作れる、更新できる
- Salesでログイン：自分orgのclientsだけ見える、作れる、更新できる
- Salesが作ったclientが即一覧に出る、リロードしても残る
- SalesがDirection任命すると、Directionで見えるようになる
- Directionは任命済みだけ見えて、ステージ更新できる（任命外は見えない）
- create/stage/assign のたびに `client_events` に append-only 記録が残る
- 失敗時も白画面にならず原因が分かる（console + 最小通知）
