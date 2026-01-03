
infra/
Files

docker-compose.yml

Caddyfile

.env.example（雛形。実値は .env に入れるがGit禁止）

deploy.md（デプロイ/運用メモ）

Run (EC2)
cd /opt/palss/infra
cp .env.example .env   # 実値をセット（コミット禁止）
chmod 600 .env
docker compose up -d --build
docker compose ps
curl -I http://127.0.0.1/

Logs / Restart
docker compose logs --tail=200 caddy
docker compose logs --tail=200 n8n
docker compose restart caddy


