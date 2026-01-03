# Reports-plan4_0102

SSOT
- Repo root: C:/Users/brain/Documents/PALSS-SYSTEM2
- Branch: chore/backup
- EC2: Palss-server / i-059c8de93b970739d / EIP 3.114.125.86 / Amazon Linux 2023
- Docker/Compose/Buildx: Docker 25.0.13 / Compose v5.0.1 / Buildx v0.30.1
- Infra path on EC2: /opt/palss/infra
- Services（image/port）
  - caddy: caddy:2.7 (80:80)
  - n8n: n8nio/n8n:1.77.3 (127.0.0.1:5678->5678)
  - postgres: postgres:16 (internal 5432/tcp)
  - mcp: build ../mcp (127.0.0.1:8000->8000)

1. 目的（Plan4の狙い）
- docker-compose + reverse proxy で本番の型（n8n/postgres/mcp/caddy）を確定し、EC2内で疎通確認まで通す。
- 外部公開はPlan5で行うため、Plan4ではローカル（EC2内）疎通がゴール。

2. 前提（Plan1/2/3との接続）
- Plan1でEIP/SG/SSMが整備済み（接続基盤は確立）。
- Plan2でDocker/Compose/Buildxが整備済み（/opt/palss配下の起動前提はOK）。
- Plan3でリポジトリ構成が確定し、infra/mcp/workflows/docs の置き場が固定。

3. 実施内容（時系列ログ）
3-1. 実行ディレクトリの確認（理由：compose build のパス不整合を避ける）
実行場所：EC2（SSH/SSM）
```bash
pwd
ls -la
cd /opt/palss/infra
pwd
```
目的：composeの相対パス（mcp build: ../mcp）を正しく解釈させる。

3-2. .env の作成と権限（理由：SecretsはEC2のみ、Git禁止）
実行場所：EC2（SSH/SSM）
```bash
touch .env
chmod 600 .env
ls -la .env
```
目的：Secrets漏洩を防ぐ。値は必ず伏字（********）で管理。

3-3. docker-compose 起動（理由：4サービスをまとめて起動）
実行場所：EC2（SSH/SSM）
```bash
docker compose up -d --build
```
目的：infra配下のcomposeを起動し、caddy/n8n/postgres/mcpを同時に立ち上げる。

3-4. 稼働確認（理由：起動状態と疎通の即時確認）
実行場所：EC2（SSH/SSM）
```bash
docker compose ps
```
期待：postgres / n8n / mcp / caddy が Up。

3-5. 疎通確認（EC2内）
実行場所：EC2（SSH/SSM）
```bash
curl -I http://127.0.0.1:5678/
curl -i http://127.0.0.1:8000/health
curl -i http://127.0.0.1/mcp/health
```
期待（例）：
- 5678: `HTTP/1.1 200 OK`
- 8000: `HTTP/1.1 200 OK` + `{"ok":true}`
- /mcp/health: `HTTP/1.1 200 OK`

3-6. n8n → Postgres 設定確認（理由：n8nがDB接続できているか確認）
実行場所：EC2（SSH/SSM）
```bash
docker compose exec n8n sh -lc 'env | egrep "DB_TYPE|DB_POSTGRESDB_HOST|DB_POSTGRESDB_DATABASE|DB_POSTGRESDB_USER" | sort'
```
目的：n8nがPostgresに接続する設定になっていることを確認（機密値は表示しない）。

4. docker-compose.yml の最終形の意図（要点解説）
- ports を 127.0.0.1 バインドにする理由：外部公開をPlan5まで防ぎ、EC2ローカル疎通のみ許可するため。
- networks（internal/web）：
  - internal：内部サービス間の通信に限定（postgres/mcp/n8n）。
  - web：caddy と n8n/mcp のプロキシ経路を用意。
- volumes（postgres_data / n8n_data / caddy_data など）：コンテナ再起動でもデータを維持。
- depends_on：起動順序の最低保証（postgres → n8n など）。

5. Caddyfile の最終形の意図（要点解説）
- reverse_proxy の役割：外部入口を1つに集約し、内部サービスに安全に転送。
- / と /mcp / /n8n の扱い：
  - Plan4はEC2内疎通のみが目的。
  - /mcp/health で疎通確認を行い、/mcp/ 直下はアプリ側仕様に合わせる。
- 外部公開はPlan5で実施（HTTPS/ドメイン対応）。

6. 疎通確認（DoDチェック）と証跡
6-1. docker compose ps
実行場所：EC2（SSH/SSM）
```bash
docker compose ps
```
例（要点だけ）：
```text
postgres  Up
n8n       Up
mcp       Up
caddy     Up
```
実出力：
```text
（ここに docker compose ps の実出力を貼る）
```

6-2. n8n（5678）
実行場所：EC2（SSH/SSM）
```bash
curl -I http://127.0.0.1:5678/
```
例：`HTTP/1.1 200 OK`
実出力：
```text
（ここに curl -I http://127.0.0.1:5678/ の実出力を貼る）
```

6-3. mcp（8000/health）
実行場所：EC2（SSH/SSM）
```bash
curl -i http://127.0.0.1:8000/health
```
例：`HTTP/1.1 200 OK` + `{"ok":true}`
実出力：
```text
（ここに curl -i http://127.0.0.1:8000/health の実出力を貼る）
```

6-4. Caddy 経由（/mcp/health）
実行場所：EC2（SSH/SSM）
```bash
curl -i http://127.0.0.1/mcp/health
```
例：`HTTP/1.1 200 OK`
実出力：
```text
（ここに curl -i http://127.0.0.1/mcp/health の実出力を貼る）
```

6-5. n8nがPostgresを使っている根拠
根拠1：env の設定値を確認（機密は伏字）
実行場所：EC2（SSH/SSM）
```bash
docker compose exec n8n sh -lc 'env | egrep "DB_TYPE|DB_POSTGRESDB_HOST|DB_POSTGRESDB_DATABASE|DB_POSTGRESDB_USER" | sort'
```
実出力：
```text
DB_POSTGRESDB_DATABASE=********
DB_POSTGRESDB_HOST=postgres
DB_POSTGRESDB_USER=********
DB_TYPE=postgresdb
```
根拠2：n8nログでDB接続を確認
実行場所：EC2（SSH/SSM）
```bash
docker compose logs --tail=200 n8n
```
実出力：
```text
（ここに docker compose logs --tail=200 n8n の実出力を貼る）
```

7. エラー一覧（発生箇所→原因→対処→再発防止）
7-1. compose build で mcp build context が見つからず失敗
- エラー：unable to prepare context: path "/opt/mcp" not found
- 原因：compose実行ディレクトリ/ build指定パスの不整合
- 対処：/opt/palss/infra から実行、mcp の build パスを ../mcp に統一、必要ファイル配置を確認
- 再発防止：composeは /opt/palss/infra で実行するルールを固定

7-2. curl が 127.0.0.1:5678 / 8000 へ接続できない
- 原因：ports 未公開 or bind 設定不一致
- 対処：n8n と mcp を 127.0.0.1 バインドで ports 公開
  - 例：`"127.0.0.1:5678:5678"` / `"127.0.0.1:8000:8000"`
- 再発防止：Plan4のcompose定義に固定

7-3. container_name 競合で compose up が止まる
- エラー：Conflict. The container name "/mcp" is already in use ...
- 原因：既存コンテナ名固定（container_name: mcp）と衝突
- 対処：既存コンテナ停止・削除（例：docker rm -f mcp / docker compose down）→ 再度 up
- 再発防止：不要コンテナの整理を手順に明記

7-4. caddy 経由で /mcp/ が 502 になった
- 事実：/mcp/ は 502、/mcp/health は 200
- 原因候補：アプリ側に “/” ルートが無い（404）・/mcp ルーティングの期待パス違い
- 対処：ヘルスチェックは /health に統一し、caddy ルーティングも /mcp/health で疎通を取る
- 再発防止：Plan4のDoDは /mcp/health を正とする。/mcp/ は Plan6 でAPI設計と合わせて整備する。

8. コマンド一覧（意味つき・初心者向け）
|カテゴリ|コマンド|目的|期待する出力|出力が違う場合の見方|
|---|---|---|---|---|
|Docker基礎|`docker ps`|起動中コンテナ確認|対象コンテナがUp|出てこない場合はcompose未起動/停止|
|Docker基礎|`docker logs <name>`|ログ確認|エラーがない/起動完了|エラー行を探す|
|Docker基礎|`docker rm -f <name>`|衝突解消|削除完了|使われている場合は停止が必要|
|Docker基礎|`docker exec -it <name> sh`|内部確認|シェルに入れる|コンテナ停止中なら失敗|
|Compose運用|`docker compose up -d --build`|起動/再ビルド|Up完了|ビルド失敗ならログ確認|
|Compose運用|`docker compose down`|全停止|Stopped|データはvolumeに残る|
|Compose運用|`docker compose ps`|サービス状態|全てUp|Exitがあればlogsへ|
|Compose運用|`docker compose logs --tail=200 <svc>`|直近ログ確認|起動完了ログ|エラー原因の特定（対象サービスに注目）|
|Compose運用|`docker compose restart <svc>`|再起動|restart成功|繰り返す場合は設定確認|
|疎通|`curl -I http://127.0.0.1:5678/`|n8n疎通|200/3xx|応答なしならport/bind確認|
|疎通|`curl -i http://127.0.0.1:8000/health`|mcp疎通|200 + {"ok":true}|500/502はアプリ側|
|疎通|`curl -i http://127.0.0.1/mcp/health`|caddy経由|200|502ならCaddyfile確認|
|設定確認|`env \| egrep ...`|n8n DB設定確認|DB_* が期待値|未設定なら.env確認|
|設定確認|`ls -la` / `cat`|ファイル存在確認|対象ファイルあり|権限/配置ミス|

9. Doneチェック（Plan4の定義に沿って○×）
- docker compose ps で4サービスがUp：○
- EC2内疎通確認（5678/8000/ mcp proxy）：○
- N8N_ENCRYPTION_KEY を固定した：○（値は伏字で管理）
- Caddy 経由の /mcp/health で疎通できる：○

10. 次のアクション（Plan5への引き継ぎ）
- ドメイン設計とHTTPS化（CloudFront + ACM / n8n subdomain の整理）
- CaddyのHTTPS運用とN8N_HOST/WEBHOOK_URL/PROTOCOLの整合
- 外部公開ポートの最小化（443中心）とSGルールの最終化

補足：Plan4で使った主なコマンド（追記事項）
実行場所：EC2（SSH/SSM）
```bash
docker compose ps
docker compose logs --tail=200 n8n
docker compose logs --tail=200 mcp
docker compose logs --tail=200 caddy
curl -I http://127.0.0.1:5678/
curl -i http://127.0.0.1:8000/health
curl -i http://127.0.0.1/mcp/health
docker compose exec n8n sh -lc 'env | egrep "DB_TYPE|DB_POSTGRESDB_HOST|DB_POSTGRESDB_DATABASE|DB_POSTGRESDB_USER" | sort'
```

.env の運用ルール（重要）
- .env はEC2だけに置く（Git禁止）
- 権限は 600（`chmod 600 .env`）
- Secretsは必ず伏字（例：********）で管理し、レポートには書かない

社内共有用：最小テンプレ
Plan4=OK / ComposeUp=4services / LocalCurl=n8n+mcp+proxy OK
