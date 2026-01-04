# Reports-plan7_0104

0. 結論（3行）
- 外部 → n8n(Webhook) → n8n(認証) → MCP(内部API) → Supabase(insert) が通った
- /health 200、n8n Executions 成功（緑）
- MCPは外部非公開、n8nのみ公開（Caddy経由）

1. SSOT（確定情報）
- EC2: Palss-server（Amazon Linux 2023）
- Instance Type: t3.large
- EIP: 3.114.125.86
- 配置: /opt/palss/infra
- Docker: 25.0.13 / Compose: v5.0.1 / Buildx: v0.30.1
- 稼働サービス（compose）
  - caddy: 80/443 公開
  - n8n: 127.0.0.1:5678（Caddy経由で公開）
  - mcp: 127.0.0.1:8000（外部公開しない）
  - postgres: internal 5432
- 公開URL:
  - n8n UI: https://n8n.3.114.125.86.nip.io
  - Webhook入口: https://n8n.3.114.125.86.nip.io/webhook/palss
- 内部URL（n8n → MCP）:
  - http://mcp:8000/api/palss/handle
- Secretsはレポートに書かない（例: <WEBHOOK_SECRET> / <MCP_INTERNAL_TOKEN>）

2. Plan7 Done条件（チェックリスト形式）
- [ ] Done条件→確認→証拠：外部からWebhookにPOSTできる（secretヘッダ必須）→ curl.exe / Invoke-RestMethod → n8n Executions が成功（緑）
- [ ] Done条件→確認→証拠：n8n内で認証が通り、MCPへHTTP Requestできる → Workflow実行履歴 → HTTP Request node が成功
- [ ] Done条件→確認→証拠：MCPがSupabaseにINSERTし、MCPが ok/saved を返す → MCPログ → insert成功ログ
- [ ] Done条件→確認→証拠：n8nがRespond to Webhookで応答できる → Webhook呼び出し → 200応答
- [ ] Done条件→確認→証拠：/health 200 / n8n output / mcp logs / curl health の証跡が揃っている

3. 検証手順（コピペ可）
3-1. EC2での確認（docker compose ps、mcp health）
```bash
cd /opt/palss/infra
docker compose ps
curl -i http://127.0.0.1:8000/health
```

3-2. n8nのExecutions確認手順（UI導線）
- n8n UI にログイン
- 対象ワークフローを開く
- 右上の「Executions」を開き、最新が Success（緑）であることを確認
- HTTP Request / Respond to Webhook の各ノード出力も確認

3-3. MCPログ確認（insertの証跡）
```bash
docker compose logs --since "10m" mcp
```

3-4. Windows（PowerShell）から叩く例
注意: PowerShell の curl はエイリアスなので、curl.exe / Invoke-RestMethod を併記する。

curl.exe
```powershell
curl.exe -X POST "https://n8n.3.114.125.86.nip.io/webhook/palss" `
  -H "Content-Type: application/json" `
  -H "X-Webhook-Secret: <WEBHOOK_SECRET>" `
  -d "{\"event\":\"test\",\"ts\":\"2026-01-04T00:00:00Z\",\"data\":{\"ping\":\"ok\"}}"
```

Invoke-RestMethod
```powershell
$body = @{ event = "test"; ts = "2026-01-04T00:00:00Z"; data = @{ ping = "ok" } } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method POST -Uri "https://n8n.3.114.125.86.nip.io/webhook/palss" `
  -ContentType "application/json" `
  -Headers @{ "X-Webhook-Secret" = "<WEBHOOK_SECRET>" } `
  -Body $body
```

4. 何が問題だったか / なぜ「200なのに入らない」に見えたか
- Codeノードで止まっていた可能性（Respond to Webhookまで到達しない）
- header名の揺れ（x-webhook-secret / X-Webhook-Secret など）で認証が落ちる
- n8n → MCP の X-Internal-Token 欠落で 401 になるケース
- 401は「トークン無し直叩き」では正常挙動であり、失敗と誤解しやすい

5. 今回なぜ通ったか（成功条件）
- PC → Webhook（secret）
- Codeノード一致
- HTTP Request で MCP_INTERNAL_TOKEN を付けてMCPへ
- MCPが保存して200返し
- Respond to Webhookで返す

6. 共有ルール（重要）
- 社外共有OK: フロントURL（CloudFront）/ クライアント導線のみ
- 社外共有NG: n8n管理URL、MCP内部URL、secret、token、supabase keys

7. 次のPlanへの接続（Plan8へ）
監視/バックアップ/ロールバックを“最小ライン”で固める。
