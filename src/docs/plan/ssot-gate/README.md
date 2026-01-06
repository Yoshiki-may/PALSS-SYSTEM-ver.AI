# SSOT Gate Playbook（Phase A→B）— PALSS SYSTEM
Last updated: 2025-12-31

このフォルダは、PALSS SYSTEM の「SSOTゲート（クライアント作成・閲覧・更新・監査ログ）」を **本番寄せ**で運用・復旧するためのプレイブックです。

## 目的
- Supabase を正本（SSOT）として、クライアントが「作れる・見える・更新できる」状態を維持する
- Sales / Direction / Support の権限を DB（RLS）で担保する（UIで誤魔化さない）
- client_events を append-only（追記のみ）で監査ログとして残す
- つまづき（PGRST204 / 42501 / clientsが0 / 白画面）を再発しにくくする

---

## 参照順（迷ったらこの順）
1. **../../implementation/supabase/PHASE_A_DB_CONTRACT.md**  
   DBの“契約”を揃える（列不足・NULL不足・参照先ミスを無くす）
2. **../../implementation/supabase/PHASE_B_RLS_PROD.md**  
   本番寄せRLS（Sales/Direction/Support）＋append-onlyをDBで担保
3. **../../implementation/supabase/VERIFICATION_A_TO_B.md**  
   今回の確定値（Go判定の実測、ポリシー一覧）と、検証手順
4. **TROUBLESHOOTING.md**  
   エラー別の原因と対処（最短復旧ルート）
5. **DIRECTION_E2E.md**
   Directionの任命→可視→stage更新→events追記のE2E手順

---

## 定義（ここが揺れると破綻する）
### SSOT（正本）
- **Supabase DBが正本**。LocalStorageはキャッシュ（壊れても再生成する前提）

### org（組織）
- org参照は **`public.orgs`** に統一  
- `organizations` は使わない（参照禁止）

### members（メンバー）
- `public.members` は auth.users と 1:1 の拡張プロフィール
- 前提：**members.id = auth.uid()**（今回のDB設計）

### clients（クライアント）
- SSOTクライアントは `public.clients`
- 本番寄せの権限判断は **clients.org_id / clients.sales_rep_id / clients.direction_rep_id** を使う

### client_events（監査ログ）
- `public.client_events` は append-only（追記のみ）
- create / stage change / direction assign 等がここに残る

---

## 役割（本番寄せ要件）
- **Support**：全クライアント閲覧 / 作成 / 更新 가능（管理者）
- **Sales**：自分の org の clients のみ閲覧 / 作成 / 更新 가능
- **Direction**：Salesから任命された clients（direction_rep_id = auth.uid()）のみ閲覧 / 更新 가능

---

## 最終E2E（合格条件）
- Supportログイン：
  - 全clientsが見える / 作れる / 更新できる
- Salesログイン：
  - 自orgのみ見える
  - 新規作成できる（即反映、リロードで残る）
- Directionログイン：
  - 任命前は空（または任命済みのみ）
  - 任命後はそのクライアントだけ見える・更新できる
- client_events：
  - create / stage / assign のたびにinsertが増える
  - update/deleteができない（append-only）

---

## このフォルダのファイル一覧
- ../../implementation/supabase/PHASE_A_DB_CONTRACT.md：DB契約（列・NULL・参照）を揃える（Phase A）
- ../../implementation/supabase/PHASE_B_RLS_PROD.md：本番寄せRLS＋append-only（Phase B）
- ../../implementation/supabase/VERIFICATION_A_TO_B.md：今回確定した実測値・ポリシー一覧・検証
- TROUBLESHOOTING.md：エラー別の最短復旧手順
- DIRECTION_E2E.md：Direction E2E（stage不整合の修正手順）
