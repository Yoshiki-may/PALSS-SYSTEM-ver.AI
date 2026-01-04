# Reports-plan8_0104

0. 結論（3行）
- 納品前の最小ライン（監視/バックアップ/ロールバック/費用とリスクの説明材料）を整備
- /opt/palss/backup に成果物が揃い、EBS snapshot も作成済み
- 事故時は Runbook に沿って復旧可能

1. SSOT（確定情報）
- EC2: Palss-server（Amazon Linux 2023）
- Instance Type: t3.large
- EIP: 3.114.125.86
- 配置: /opt/palss/infra
- サービス: caddy / n8n / mcp / postgres（Plan7と同じ）
- 監視の見る場所:
  - docker compose ps
  - MCP /health
  - n8n Executions（UI）

2. 監視（最小ライン）
2-1. restart: unless-stopped の確認
```bash
cd /opt/palss/infra
docker compose config | grep -n "restart" -A1
```

2-2. 日次チェック（コピペ）
```bash
cd /opt/palss/infra
docker compose ps
curl -i http://127.0.0.1:8000/health
docker compose logs --since "5m" mcp | tail -n 50
```

2-3. n8n Executions の確認（UI導線）
- n8n UI にログイン
- 対象ワークフローを開く
- 右上「Executions」で最新が Success（緑）を確認
- HTTP Request / Respond to Webhook の出力も確認

3. バックアップ（最小ライン）
3-1. 何をバックアップするか（優先順位）
- Postgres（n8n永続DB）
- N8N_ENCRYPTION_KEY（※値は書かない）
- workflow JSON
- MCPコード
- EBS snapshot（最重要）

3-2. EC2側成果物（作成済み）
/opt/palss/backup の中身（そのまま列挙）:
- compose_2026-01-04.resolved.yml
- images_2026-01-04.txt
- infra_env_2026-01-04.env（※中身の値は出さない）
- mcp_2026-01-04.tgz
- n8n_2026-01-04_1744.sql.gz
- workflows_2026-01-04.json

作成コマンド例（Secretsは伏せる）
```bash
cd /opt/palss
mkdir -p /opt/palss/backup

# compose の解決済み設定
docker compose -f /opt/palss/infra/docker-compose.yml config > /opt/palss/backup/compose_2026-01-04.resolved.yml

# イメージ一覧
docker images > /opt/palss/backup/images_2026-01-04.txt

# .env は値を表示しない（ファイルとして保存）
cp /opt/palss/infra/.env /opt/palss/backup/infra_env_2026-01-04.env
chmod 600 /opt/palss/backup/infra_env_2026-01-04.env

# n8n DB バックアップ（n8nのPostgres）
docker compose -f /opt/palss/infra/docker-compose.yml exec -T postgres \
  pg_dump -U <POSTGRES_USER> <POSTGRES_DB> | gzip > /opt/palss/backup/n8n_2026-01-04_1744.sql.gz

# MCPコード
cd /opt/palss
 tar -czf /opt/palss/backup/mcp_2026-01-04.tgz mcp

# workflows JSON（n8n UI から export したものを配置）
cp /opt/palss/infra/workflows/export.json /opt/palss/backup/workflows_2026-01-04.json
```

3-3. EBS snapshot（作成済み：確定値）
- Volume ID: vol-007435889f87c874c
- Volume Type: gp3
- Volume Size: 100 GiB
- Snapshot ID: snap-0f265dc52d2ed4164
- Full snapshot size: 4.14 GiB
- Source volume: vol-007435889f87c874c

4. ロールバック（壊したら戻す：コピペRunbook）
4-1. ロールバック対象
- MCP / n8n / workflows / CloudFront

4-2. MCP戻し（tgz復元 → restart → health確認）
```bash
cd /opt/palss
rm -rf /opt/palss/mcp
mkdir -p /opt/palss/mcp
tar -xzf /opt/palss/backup/mcp_2026-01-04.tgz -C /opt/palss
cd /opt/palss/infra
docker compose up -d --build mcp
curl -i http://127.0.0.1:8000/health
```

4-3. n8n workflow import（UI導線）
- n8n UI にログイン
- 対象ワークフローを開く
- 右上メニュー → Import from file
- /opt/palss/backup/workflows_2026-01-04.json を指定
- 保存して実行確認

4-4. n8n DB restore（最終手段）
注意: **DB復旧は破壊的操作。必ず事前に停止し、正しいDBを確認してから実行。**
```bash
cd /opt/palss/infra
docker compose stop n8n

gunzip -c /opt/palss/backup/n8n_2026-01-04_1744.sql.gz | \
  docker compose exec -T postgres psql -U <POSTGRES_USER> <POSTGRES_DB>

docker compose up -d n8n
```

4-5. EBS snapshot から復旧する手順
注意: **危険操作。必ず作業前に停止手順と影響範囲を確認すること。**
- AWS コンソールで Snapshot ID を選択し、新しい Volume を作成
- 対象EC2を停止
- 既存Volumeをデタッチし、新Volumeをアタッチ
- EC2起動後、/opt/palss の整合と docker compose ps を確認

5. 費用とリスク（CEOに説明できる形）
- 固定費の要因: EC2(t3.large)、EBS(100GiB gp3)、CloudFront/S3（転送量）
- リスク: Secrets漏洩 / Webhook公開 / バックアップ無し / n8n更新事故
- 現状の対策: Gitに入れない、内部ポート非公開、snapshot/backup成果物、image/tag固定（可能なら）

6. 完了判定（Go/No-Go）
- [ ] docker compose ps が全てUp
- [ ] /health 200
- [ ] n8n Executions が成功
- [ ] /opt/palss/backup に成果物が存在
- [ ] snapshot ID が確認できる（本レポートに記載済み）
- [ ] ロールバック手順がコピペで実行できる（本レポート末尾に記載）
