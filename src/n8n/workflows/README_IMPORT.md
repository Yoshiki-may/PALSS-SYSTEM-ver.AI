# README_IMPORT

## 1) Import手順
1. n8n UI で "Import from file" を選択
2. `PALSS__Ingress__Webhook_v1.json` と `PALSS__Ops__ErrorWorkflow_v1.json` を順番に取り込み
3. 各ワークフローを保存（Save）

## 2) WF90 を Error Workflow として有効化
- n8n UI の "Settings" → "Error Workflows" で `PALSS__Ops__ErrorWorkflow_v1` を指定
- または各ワークフロー設定で Error Workflow を `PALSS__Ops__ErrorWorkflow_v1` に指定

## 3) 必要な環境変数
- PALSS_WEBHOOK_SECRET
- PALSS_MCP_INTERNAL_TOKEN
- PALSS_MCP_URL（任意、未設定時は `http://mcp:8000/api/palss/handle` を使用）

## 4) 動作確認方法
### 成功例（200）
```bash
curl -i -X POST "https://n8n.3.114.125.86.nip.io/webhook/palss" \
  -H "Content-Type: application/json" \
  -H "X-PALSS-SECRET: <WEBHOOK_SECRET>" \
  -d '{"token":"dummy","event":"test","ts":"2026-01-04T00:00:00Z","data":{"ping":"ok"}}'
```

### 失敗例（401）
```bash
curl -i -X POST "https://n8n.3.114.125.86.nip.io/webhook/palss" \
  -H "Content-Type: application/json" \
  -H "X-PALSS-SECRET: <WRONG_SECRET>" \
  -d '{"token":"dummy"}'
```

### 失敗例（400）
```bash
curl -i -X POST "https://n8n.3.114.125.86.nip.io/webhook/palss" \
  -H "Content-Type: application/json" \
  -H "X-PALSS-SECRET: <WEBHOOK_SECRET>" \
  -d '{"event":"test"}'
```

### WF90 の確認
- WF01 を意図的に失敗させる（401/400/502）
- `PALSS__Ops__ErrorWorkflow_v1` が起動し、整形済みの error / workflow / execution がログに残ることを確認

## 5) 通知の差し込みポイント
- `PALSS__Ops__ErrorWorkflow_v1` の "Format Error" の後ろに通知ノードを追加する
- SMTP 等が整ったらここに差し込む

## 6) MCP endpoint の差し替え
- MCP endpoint を変更する場合は `PALSS__Ingress__Webhook_v1.json` の HTTP Request ノードで
  `PALSS_MCP_URL` またはデフォルトURLを差し替える
