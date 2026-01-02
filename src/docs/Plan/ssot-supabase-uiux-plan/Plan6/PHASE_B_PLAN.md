
```md
# PHASE_B_PLAN.md — Phase B（RLS本番寄せ）完璧プラン（Sales/Direction/Support）
Date: 2025-12-31  
Scope: Supabase RLS（clients / client_events / members / orgs）＋ append-only担保（UPDATE/DELETE禁止）  
Goal: 本番寄せ権限をDBで担保し、SSOTゲートを“運用可能”な状態にする。

---

## 0. Phase Bの前提（必須）
- Phase A 検証（PHASE_A_VERIFICATION.md）が Go である
- 少なくとも以下が成立している：
  - `clients.org_id` が存在
  - `members.id = auth.uid()` の設計（あなたのDBはこの前提）
  - `members.role` は enum `member_role` で、値に 'sales' 'direction' 'support' が存在
  - `members.org_id` が NOT NULL

---

## 1. 権限要件（絶対）
- Support：全clients閲覧/作成/更新可能（管理者）
- Sales：自分の org の clients のみ閲覧/作成/更新可能
- Direction：Salesから任命された clients のみ閲覧/更新可能（direction_rep_id = auth.uid()）
- client_events：append-only（insertのみ）。閲覧は clients の閲覧権限に従う。

---

## 2. 方針（安全設計）
### 2.1 Support判定は “members.role” を正本にする
- `exists (select 1 from members where id = auth.uid() and role='support'::member_role)`

### 2.2 Salesのorg一致は “members.org_id” を正本にする
- `clients.org_id = (select org_id from members where id = auth.uid())`

### 2.3 Directionの任命は “clients.direction_rep_id” を正本にする
- `clients.direction_rep_id = auth.uid()`

---

## 3. 実施手順（順番固定）
### B-1 members のRLS（まず自分のmembers行が取れるようにする）
目的：RLSポリシー内の subquery が成立し、アプリがmembersを取得できる状態にする。

- authenticated：自分のmembers行のみ select可
- support：全members select可（管理者）

### B-2 orgs のRLS（必要なら）
- support：全org select可
- sales/direction：自分のorgのみ select可（アプリがorg参照する場合）

※ orgsをアプリが直接読まないなら不要だが、本番寄せでは入れておくと安全

### B-3 clients のRLS（本丸）
- SELECT
  - support：全件
  - sales：org一致のみ
  - direction：direction_rep_id一致のみ
- INSERT
  - support：可（全件）
  - sales：org_idが自分のorg、かつ sales_rep_id=auth.uid の行のみ可
  - direction：不可（原則）
- UPDATE
  - support：全件可
  - sales：org一致の行のみ可（with checkでorg逸脱禁止）
  - direction：direction_rep_id一致の行のみ可（with checkで任命維持）
- DELETE
  - 原則なし（＝全員禁止）。必要なら support のみ許可を追加。

### B-4 client_events のRLS（append-only）
- SELECT：clientsと同じ可視性（support全件 / sales org / direction 任命）
- INSERT：
  - actor_id = auth.uid() を強制
  - org_id が対象clientのorg_idと一致
  - かつ本人がそのclientにアクセス可能（上記のclients可視性と同条件）
- UPDATE/DELETE：許可しない

### B-5 append-only強制（DBトリガー推奨）
RLSだけだと service role 等で更新できる可能性があるため、DBレベルで UPDATE/DELETE を拒否するトリガーを入れる（本番寄せ）。

---

## 4. Done条件（Phase B）
- sales@palss.com でログイン：自分orgのclientsのみ見える／作れる
- direction@palss.com でログイン：任命済みのclientsのみ見える／更新できる
- support（demo）でログイン：全clients見える／作れる／更新できる
- salesが direction_rep_id を設定した瞬間、directionで見える
- client_events は insert でき、update/delete はできない（append-only）
