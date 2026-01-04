# Reports-plan6_0103

SSOT（対象環境）
- Repo root: C:\Users\brain\Documents\PALSS-SYSTEM2
- Branch: chore/backup
- EC2: Palss-server（Amazon Linux 2023）
- Instance ID: i-059c8de93b970739d
- EIP: 3.114.125.86
- Infra path: /opt/palss/infra
- docker compose 稼働: caddy / n8n / mcp / postgres
- n8n 暫定URL: https://n8n.3.114.125.86.nip.io

1. 今日やったこと（1段落）
MCP本体（FastAPI）を実運用構成へ置き換え、GET /health と POST /api/palss/handle を通し、X-Internal-Token 認証で 401→（初回はテーブル無しで500）→テーブル作成→成功→selectで確認、の正しい進捗に沿って動作確認まで実施しました。

2. 実施記録（時系列：コマンド→結果→ログ要点）
前提：EC2 (Palss-server / Amazon Linux 2023) / /opt/palss/infra

起動
```bash
cd /opt/palss/infra
docker compose up -d --build
docker compose ps
```
結果（例）：
- caddy / n8n / mcp / postgres が Up

health
```bash
curl -i http://127.0.0.1:8000/health
```
結果（例）：
- HTTP/1.1 200 OK

トークン無し（401が正しい）
```bash
curl -i -X POST http://127.0.0.1:8000/api/palss/handle \
  -H "Content-Type: application/json" \
  -d '{"event":"test","ts":"2026-01-03T00:00:00Z","data":{"hello":"world"}}'
```
結果（例）：
- HTTP/1.1 401 Unauthorized

.envからトークンを読み込む（貼り付け不要）
```bash
TOKEN=$(grep -E '^MCP_INTERNAL_TOKEN=' /opt/palss/infra/.env | cut -d= -f2-)
```
結果：
- トークン値は表示しません（<REDACTED>）

トークンあり（初回は500でもOK、テーブル作成後は成功）
```bash
curl -i -X POST http://127.0.0.1:8000/api/palss/handle \
  -H "Content-Type: application/json" \
  -H "X-Internal-Token: ${TOKEN}" \
  -d '{"event":"test","ts":"2026-01-03T00:00:00Z","data":{"hello":"world"}}'
```
結果（例）：
- 初回: HTTP/1.1 500 Internal Server Error（public.events 未作成）
- 作成後: HTTP/1.1 200 OK

mcpログ確認（エラー原因追跡）
```bash
docker compose logs --tail=200 mcp
```
ログ要点（例）：
- public.events が存在しないエラー
- insert 成功ログ

env受け渡し確認（値は出さない）
```bash
docker compose exec mcp sh -lc 'python - <<PY
import os
print("SUPABASE_URL set:", bool(os.getenv("SUPABASE_URL")))
print("SERVICE_ROLE_KEY length:", len(os.getenv("SUPABASE_SERVICE_ROLE_KEY","")))
print("INTERNAL_TOKEN length:", len(os.getenv("INTERNAL_TOKEN","")))
PY'
```
結果（例）：
- SUPABASE_URL set: True
- SERVICE_ROLE_KEY length: <REDACTED>
- INTERNAL_TOKEN length: <REDACTED>

3. 変更点（実装/設定：何をどう変えたか）
- MCPをダミーから本実装へ置換し、GET /health と POST /api/palss/handle を有効化しました。
- 認証ヘッダ X-Internal-Token を必須化し、infra/.env の MCP_INTERNAL_TOKEN を MCPコンテナ内の INTERNAL_TOKEN に渡す構成へ変更しました。
- Supabaseへの insert を public.events に行うよう実装しました。
- 変更・確認したファイル/パス：
  - /opt/palss/mcp/app/main.py
  - /opt/palss/mcp/requirements.txt
  - /opt/palss/mcp/Dockerfile
  - /opt/palss/infra/docker-compose.yml（mcpを build: ../mcp）
  - /opt/palss/infra/.env（追記のみ。値は書かない）

4. 動作確認（必ず200/401/500/成功の期待値を書く）
- GET /health → 200 OK
- POST /api/palss/handle（トークン無し）→ 401 Unauthorized
- POST /api/palss/handle（トークンあり・初回）→ 500 Internal Server Error（public.events 未作成）
- public.events 作成後 → POST /api/palss/handle が 200 OK

5. エラーと対処
- public.events が存在せず 500
  - 原因：テーブル未作成
  - 対処：Supabaseで public.events を作成
  - 解決後：200 OK、select で確認

6. 新卒向け追走手順（最短コピペ＋チェック観点）
手順A：起動と疎通
```bash
cd /opt/palss/infra
docker compose up -d --build
docker compose ps
curl -i http://127.0.0.1:8000/health
```
チェック観点：
- mcp が Up
- /health が 200

手順B：認証チェック（401）
```bash
curl -i -X POST http://127.0.0.1:8000/api/palss/handle \
  -H "Content-Type: application/json" \
  -d '{"event":"test","ts":"2026-01-03T00:00:00Z","data":{"hello":"world"}}'
```
チェック観点：
- 401 が返る（認証が効いている）

手順C：トークン読み込み → 500 → テーブル作成 → 成功
```bash
TOKEN=$(grep -E '^MCP_INTERNAL_TOKEN=' /opt/palss/infra/.env | cut -d= -f2-)
curl -i -X POST http://127.0.0.1:8000/api/palss/handle \
  -H "Content-Type: application/json" \
  -H "X-Internal-Token: ${TOKEN}" \
  -d '{"event":"test","ts":"2026-01-03T00:00:00Z","data":{"hello":"world"}}'
```
チェック観点（正しい進捗）：
- 401 →（初回はテーブル無くて500）→ テーブル作成 → 成功 → selectで確認

7. Doneチェック（チェックボックス形式）
- [ ] GET /health が 200 OK
- [ ] POST /api/palss/handle（トークン無し）が 401
- [ ] public.events 作成後に POST /api/palss/handle が 200
- [ ] select * from public.events で挿入確認

Supabase SQL（そのまま載せる）
作成SQL
```sql
create table if not exists public.events (
  id bigserial primary key,
  event text,
  ts text,
  data jsonb,
  created_at timestamp with time zone default now()
);
```

確認SQL
```sql
select * from public.events order by created_at desc limit 5;
```

Secretsマスキング
- SUPABASE_URL: <REDACTED>
- SUPABASE_SERVICE_ROLE_KEY: <REDACTED>
- MCP_INTERNAL_TOKEN: <REDACTED>

仕上げの追記（次のアクション）
n8nからの呼び出しは本レポート時点では未実施（curlで疑似）です。次のアクションとして、n8n の HTTP Request から http://mcp:8000/api/palss/handle を X-Internal-Token 付きで呼ぶことを実施してください。
