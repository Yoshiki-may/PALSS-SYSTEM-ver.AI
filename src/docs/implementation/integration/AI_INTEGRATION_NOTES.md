# AI Integration Notes
最終更新: 2025-12-31

## SSOT
AIが参照する正本は Supabase public schema。

## 権限
- 推奨：AI専用 “reader” ロール/ユーザー
- service_role は強権限のため最小利用（監査必須）

## 取得の基本
- 主キー：clients.id（UUID）
- 現在状態：clients.stage
- 根拠/履歴：client_events（append-only）

## RLS整合
- Directionは任命済みのみ可視
- AI用途は support or AI reader で全件参照する設計を固定する
