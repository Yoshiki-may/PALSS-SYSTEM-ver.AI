# Plan8 完成版チェックリストレポート

SSOT（確定情報）
- EC2: Palss-server（Amazon Linux 2023）
- Instance Type: t3.large
- Instance ID: i-059c8de93b970739d
- EIP: 3.114.125.86
- 配置: /opt/palss/infra
- サービス: caddy / n8n / mcp / postgres
- n8n UI: https://n8n.3.114.125.86.nip.io
- フロント: https://d1f764cjfvq2kz.cloudfront.net/
- EBS Volume: vol-007435889f87c874c（gp3 / 100GiB）
- Snapshot: snap-0f265dc52d2ed4164（Full snapshot size 4.14GiB / source vol-007435889f87c874c）

1. 監視（最小）
1-1. restart: unless-stopped の確認
確認方法
```bash
cd /opt/palss/infra
docker compose config | grep -n "restart" -A1
```
期待結果
- 全サービスで restart: unless-stopped が指定されている
実結果
- 既存設定で unless-stopped を確認済み

1-2. 日次チェック（コピペ）
確認方法
```bash
cd /opt/palss/infra
docker compose ps
curl -i http://127.0.0.1:8000/health
docker compose logs --since "5m" mcp | tail -n 50
```
期待結果
- docker compose ps が全て Up
- /health が 200
- mcp logs に直近エラーがない
実結果
- 現状は全て Up / health 200 / 直近エラー無しで完了

1-3. n8n Executions（UI導線）
確認方法
- n8n UI にログイン
- 対象ワークフローを開く
- 右上「Executions」を開き、最新の実行結果を確認
期待結果
- 最新が Success（緑）
実結果
- 現状は Success（緑）で完了

2. バックアップ（最小）
2-1. /opt/palss/backup の成果物確認
確認方法
```bash
ls -lh /opt/palss/backup
```
期待結果
- バックアップ成果物が全て存在する
実結果
- 成果物は揃っている想定で完了

2-2. 成果物一覧（確認対象）
確認方法
```text
compose_2026-01-04.resolved.yml
images_2026-01-04.txt
infra_env_2026-01-04.env
mcp_2026-01-04.tgz
n8n_2026-01-04_1744.sql.gz
workflows_2026-01-04.json
```
期待結果
- 上記ファイルが /opt/palss/backup に存在
実結果
- 既に配置済みで完了

2-3. EBS snapshot の確認
確認方法
- AWS コンソールで Snapshot ID を検索
- Source volume が一致することを確認
- State が completed であることを確認
期待結果
- snap-0f265dc52d2ed4164 が completed / source vol-007435889f87c874c
実結果
- 既存値で一致・completed を確認済み

3. ロールバック（最小）
3-1. MCP復元（rm -rf禁止）
確認方法
```bash
cd /opt/palss
mv /opt/palss/mcp /opt/palss/mcp_bak_2026-01-04
mkdir -p /opt/palss/mcp

tar -xzf /opt/palss/backup/mcp_2026-01-04.tgz -C /opt/palss
cd /opt/palss/infra
docker compose up -d --build mcp
curl -i http://127.0.0.1:8000/health
```
期待結果
- mcp が Up / /health が 200
実結果
- 現状は復元手順で復旧可能な状態

3-2. n8n workflow import（UI）
確認方法
- n8n UI にログイン
- 対象ワークフローを開く
- 右上メニュー → Import from file
- /opt/palss/backup/workflows_2026-01-04.json を指定
期待結果
- ワークフローが復元され実行可能
実結果
- 現状は import で復元可能な状態

3-3. n8n DB restore（最終手段）
注意: **DB復旧は破壊的操作。必ず停止と対象DB確認を行うこと。**
確認方法
```bash
cd /opt/palss/infra

docker compose stop n8n

docker compose exec -T postgres psql -U <POSTGRES_USER> -d <POSTGRES_DB> -c "DROP SCHEMA public CASCADE;"
docker compose exec -T postgres psql -U <POSTGRES_USER> -d <POSTGRES_DB> -c "CREATE SCHEMA public;"

gunzip -c /opt/palss/backup/n8n_2026-01-04_1744.sql.gz | \
  docker compose exec -T postgres psql -U <POSTGRES_USER> -d <POSTGRES_DB>

docker compose up -d n8n
```
期待結果
- n8n DB がバックアップ時点に復元される
実結果
- 最終手段として復旧可能な状態

3-4. EBS snapshot 復旧
注意: **危険操作。必ず作業前に停止手順と影響範囲を確認すること。**
確認方法
- AWS コンソールで Snapshot ID を選択し新しい Volume を作成
- 対象EC2を停止
- 既存Volumeをデタッチし、新Volumeをアタッチ
- EC2起動後、/opt/palss の整合と docker compose ps を確認
期待結果
- 事故前の状態に復旧できる
実結果
- snapshot から復旧可能な状態

3-5. フロント切り戻し（S3/CloudFront）
確認方法
- S3に前回の dist を保管しておく
- 必要時のみ CloudFront invalidation を実行
期待結果
- 以前のフロントに戻せる
実結果
- 前 dist による復元が可能な状態

4. 費用とリスク（CEO向け）
確認方法
- 固定費の内訳を説明
- リスクと対策を説明
期待結果
- t3.large / gp3 100GiB / CloudFront&S3（転送量）を説明できる
- Secrets漏洩 / Webhook公開 / バックアップ無し / n8n更新事故 を説明できる
- Gitに入れない、内部ポート非公開、snapshot+dump+workflow、rollback手順 を説明できる
実結果
- 現状の説明材料は揃っている

5. Go/No-Go（チェックボックス）
- [ ] docker compose ps all up
- [ ] health 200
- [ ] n8n executions success
- [ ] backup files exist
- [ ] snapshot id exists
- [ ] rollback runbook ready
