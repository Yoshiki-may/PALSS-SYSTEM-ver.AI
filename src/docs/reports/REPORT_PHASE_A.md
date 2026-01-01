# REPORT — Phase A（SSOTゲートDB前提整備）

## 目的
- SSOTゲート運用の前提となるDB契約（orgs/members/clients/client_events）を揃える
- Supabase SQL Editorで上から順に実行できる正本SQLを `DB_MIGRATIONS_SSOT_GATE.md` に固定する

## 事実（現状の前提）
- organizations参照は禁止、org参照は public.orgs を正本にする
- PGRST204（列不足）を再発させないため、clientsの必須カラムを明確化する
- client_events は append-only の器として統一する

## 変更内容（docs正本化）
- schema introspection 用SQLを先頭に追加（テーブル/カラム/制約/FK確認）
- orgs 保険の作成SQLを追加（public.orgs）
- clients 必須列（org_id/sales_rep_id/direction_rep_id/industry/stage）を add column if not exists で追加
- contract_status が存在する場合のみ stage を同期し、NULLは lead で補完
- client_events の append-only 器（orgs/clients 参照）を定義
- members の NULL 補完 → NOT NULL を安全順序で実施（member_role enum 対応）
- 検証SQL（カラム一覧/NULL確認/代表行）を添付

## SQL適用順
1) schema introspection（確認用）
2) pgcrypto 拡張（必要なら）
3) orgs 作成（IF NOT EXISTS）
4) clients 列追加 → stage同期 → stage補完 → check制約
5) client_events 作成/不足列追加
6) members NULL補完 → NOT NULL
7) 検証SQLで結果確認

## 検証手順（SQL Editor）
- `DB_MIGRATIONS_SSOT_GATE.md` の Step A-6 を上から順に実行
- clients/members/client_events のカラムとNULL状態を確認

## Phase Bへ渡す前提
- members.org_id / members.role が NOT NULL
- clients.org_id / sales_rep_id / direction_rep_id / stage / industry が存在
- client_events が orgs 参照で存在し、append-only の器が整う

## 検証結果
- 未実行（DB接続/SQL実行は環境外のため）
