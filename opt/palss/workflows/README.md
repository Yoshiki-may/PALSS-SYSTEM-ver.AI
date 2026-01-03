# workflows/

## Rule
- n8nで作ったワークフローは必ずExportしてこのフォルダに保存する
- 変更したらJSON差分でGit管理する

## Export
n8n UI -> Workflow -> Export -> workflows/*.json

## Import
n8n UI -> Import from File -> workflows/*.json

## Notes
- Webhookの秘密情報はJSONに埋めず、infra/.envで管理する
