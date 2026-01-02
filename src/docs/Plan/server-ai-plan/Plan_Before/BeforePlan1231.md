あなたがやる手順（Amazon Linux版・寄り道ゼロ）
1) EC2作成（あなた）

AMI：Amazon Linux（できれば 2023）

Instance：t3.small 以上

SG：22(自分IP), 80, 443（5678/8000は開けない）

EBS：30GB 以上

Elastic IP（推奨）

DNS：n8n.<domain> と mcp.<domain> を EC2 に向ける（Aレコード）

2) EC2へSSH → Docker / Compose 導入（あなた）
OS確認（1行）
cat /etc/os-release

A) Amazon Linux 2023 の場合（推奨）
Dockerインストール

AWS公式の手順として、AL2023は yum install -y docker で入れる案が出てる。
AWS ドキュメント

sudo yum update -y
sudo yum install -y docker
sudo usermod -aG docker ec2-user
sudo systemctl enable --now docker
newgrp docker

docker version

Docker Compose（まずはパッケージを試す → ダメなら手動）

Docker公式はRPM系で docker-compose-plugin を yum install できるとしている。
Docker Documentation

ただ、AL2023では提供が揺れるので、失敗したら手動導入に即切替（Zenn例はこの方式）。
Zenn

(1) まず試す

sudo yum install -y docker-compose-plugin
docker compose version


(2) 失敗したら手動（確実）

COMPOSE_VERSION="v2.32.4"   # 固定でOK（あとで上げてもいい）
ARCH="$(uname -m)"
if [ "$ARCH" = "x86_64" ]; then BIN="docker-compose-linux-x86_64"; else BIN="docker-compose-linux-aarch64"; fi

sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/${BIN}" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

docker compose version


（この配置パス方式はAL2023での実例がある）
Zenn

B) Amazon Linux 2 の場合（分岐）

AL2は amazon-linux-extras install docker が一般的。
AWS ドキュメント

sudo yum update -y
sudo amazon-linux-extras install -y docker
sudo usermod -aG docker ec2-user
sudo systemctl enable --now docker
newgrp docker

docker version


Composeは上の「手動導入」を使えばOK（確実ルート）。

3) 配置ディレクトリ作成（あなた）
sudo mkdir -p /opt/palss
sudo chown -R ec2-user:ec2-user /opt/palss
cd /opt/palss

4) Codex生成物を置く → 起動（あなた）

/opt/palss に下記が揃った前提：

docker-compose.yml

Caddyfile

.env（.env.exampleからコピーして埋めたもの）

mcp/（Dockerfile等）

cp .env.example .env
nano .env

docker compose up -d --build
docker compose ps

5) 疎通確認（あなた）
n8n UI

https://n8n.<domain> が開く

Webhook
curl -X POST "https://n8n.<domain>/webhook/palss-event" \
  -H "Content-Type: application/json" \
  -d '{"event":"client_created","ts":"2025-12-31T14:00:00+09:00","data":{"name":"ABC"}}'

再起動耐性
sudo reboot
# 戻ってきたら
docker compose ps

Codexに任せるもの（Amazon Linux反映済みプロンプト）
1) compose/Caddy/.env.example/deploy.md を作らせる（コピペ）
あなたはSRE/DevOpsです。質問は禁止。足りない情報は仮のプレースホルダで埋め、コメントで TODO を残してください。
目的：Amazon Linux(EC2) 1台で本番相当の構成を Docker Compose で立ち上げる。構成は caddy(https reverse proxy) + n8n + postgres + mcp。
成果物を以下のファイルパスで生成してください（内容はコピペでそのまま使える完成形）。

- /opt/palss/docker-compose.yml
- /opt/palss/Caddyfile
- /opt/palss/.env.example
- /opt/palss/deploy.md

要件：
1) 外部公開は 80/443 のみ。n8n と mcp は caddy 経由でアクセス。
2) サブドメインで分離：n8n.<YOUR_DOMAIN> → n8n:5678, mcp.<YOUR_DOMAIN> → mcp:8000
3) n8n は Postgres 永続化。n8n のデータ(/home/node/.n8n)も volume 永続化。
4) .env.example には最低限これを含める：
   - YOUR_DOMAIN
   - N8N_HOST（例: n8n.${YOUR_DOMAIN}）
   - POSTGRES_USER / POSTGRES_PASSWORD / POSTGRES_DB
   - N8N_ENCRYPTION_KEY（固定）
   - SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY（mcpコンテナ用）
5) deploy.md は Amazon Linux(ec2-user) 前提で “初回手順 / 更新手順 / ログ確認 / 再起動時の確認 / バックアップ（volume）” をコマンド付きで短くまとめる。
   - 初回手順に「sudo yum install -y docker」「sudo systemctl enable --now docker」「usermod -aG docker ec2-user」を含める。
   - docker compose plugin が無い場合の手動導入（/usr/local/lib/docker/cli-plugins/docker-compose）も deploy.md に追記する。
6) docker-compose の service 名は caddy, postgres, n8n, mcp。network は web と internal を使い分ける。
7) セキュリティ：.env をgit管理しない注意を deploy.md に明記。

出力は各ファイルの完全な内容を提示してください。

2) MCP（Dockerfile + 最小実装）を作らせる（コピペ）
あなたはPythonのMCPサーバ実装者です。質問は禁止。不足は仮値で埋め、TODOコメントで残してください。
目的：Dockerで動くMCPサーバ（Streamable HTTP）を用意し、/mcp で待ち受ける。
成果物を以下パスで生成してください（新規作成OK）。

- /opt/palss/mcp/Dockerfile
- /opt/palss/mcp/requirements.txt
- /opt/palss/mcp/app.py

要件：
1) app.py は環境変数 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY を読む（未設定なら起動時に明確にエラー）
2) MCPは Streamable HTTP で待受。ホスト 0.0.0.0、ポート 8000。
3) ツールは最小で2つ用意：
   - health(): "ok" を返す
   - echo(text: str): text を返す
（Supabase連携は TODO で関数スケルトンだけ用意。後で差し替え可能にする）
4) Dockerfile は python:3.11-slim など軽量ベース、requirements を install し、起動コマンドは python app.py もしくは uvicorn。
5) コンテナは compose から build される前提で、作業ディレクトリ /app。

出力は各ファイルの完全な内容を提示してください（コピペで使えること）。

3) n8nワークフロー雛形（Webhook受けてOK返す）を作らせる（コピペ）
あなたはn8nの設計者です。質問は禁止。
目的：Webhook(POST)を受け取り、受信内容をログに出し、200で返す最小ワークフローを作る。
成果物：
- n8n にインポートできる workflow JSON を1つ出力してください。

要件：
1) Webhook path は /palss-event （最終的に https://n8n.<domain>/webhook/palss-event で叩ける想定）
2) 受け取った JSON の event, ts, data を整形してログ（またはノード出力）に出す
3) Response node で { "status": "ok" } を返す
4) 認証は一旦無し（後でHeader検証を追加しやすいようTODOコメント）

JSON以外の文章は不要。workflow JSONだけ出す。

重要：あなたの動きの最短ループ（これだけ守ればブレない）

EC2 + DNS（あなた）

Docker/Compose導入（あなた・上のAmazon Linuxコマンド）

Codexでファイル一式生成（上3プロンプト）

/opt/palss に配置 → docker compose up -d --build

n8n UI → Webhook → MCP の順で疎通