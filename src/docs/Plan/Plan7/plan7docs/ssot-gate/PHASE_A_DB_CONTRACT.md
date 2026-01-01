# PHASE A — DB Contract（スキーマ契約）
> このファイルは Phase A のスキーマ契約（必須列・NULL制約・デフォルト・整合性）をまとめます。

## 状態
- 本パックでは「Phase A は Go 判定済み」の前提で扱います。
- 既存の内容がある場合は、このファイルに貼り替えてください。

## 最低限、ここに含めるべき項目
- public.members: id, org_id, role の意味と必須性
- public.clients: org_id, sales_rep_id, stage, direction_rep_id の意味と必須性
- public.client_events: append-only、必須列、payload規約
