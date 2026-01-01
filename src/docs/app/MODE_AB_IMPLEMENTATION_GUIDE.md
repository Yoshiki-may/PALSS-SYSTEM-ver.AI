# Mode AB Implementation Guide
最終更新: 2025-12-31

## 原則
- UI/UXを変えずにSSOT準拠へ寄せる（Step A）
- 依存方向：UI → Usecase → Repository(Adapter) → Supabase

## 禁止
- UIから直接Supabaseを叩かない（usecase経由）
- stage値の直書き禁止（enum/定数参照）
- client_events を UPDATE/DELETE しない（append-only）
- 任命前0件をバグ扱いしない（正常ケース）

## 推奨
- 更新＋events追記はRPC 1発（atomic）推奨
- 欠損データでクラッシュしないガード
