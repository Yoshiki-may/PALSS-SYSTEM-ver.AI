# PALSS Docker Compose Deploy (Amazon Linux / ec2-user)

前提: `ec2-user` でログイン、作業ディレクトリは `/opt/palss`

## 初回手順
```bash
sudo yum install -y docker
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
newgrp docker

sudo mkdir -p /opt/palss
sudo chown -R ec2-user:ec2-user /opt/palss
cd /opt/palss

# 設定ファイル配置
cp /opt/palss/.env.example /opt/palss/.env
vi /opt/palss/.env
# TODO: YOUR_DOMAIN, N8N_ENCRYPTION_KEY, SUPABASE_* を本番値に更新

# Caddyfile の admin email を更新
vi /opt/palss/Caddyfile
# TODO: admin@${YOUR_DOMAIN} を実運用の通知用メールに変更

docker compose up -d
```

## docker compose plugin が無い場合の手動導入
```bash
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -L \
  "https://github.com/docker/compose/releases/download/v2.24.6/docker-compose-linux-x86_64" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
docker compose version
```

## 更新手順
```bash
cd /opt/palss
docker compose pull
docker compose up -d
```

## ログ確認
```bash
docker compose logs -f caddy
docker compose logs -f n8n
docker compose logs -f mcp
docker compose logs -f postgres
```

## 再起動時の確認
```bash
docker compose ps
docker compose logs --tail=100 caddy
```

## バックアップ（volume）
```bash
mkdir -p /opt/palss/backups

# n8n data
docker run --rm \
  -v palss_n8n_data:/data:ro \
  -v /opt/palss/backups:/backup \
  alpine:3 \
  sh -c "tar czf /backup/n8n_data_$(date +%Y%m%d%H%M%S).tgz -C /data ."

# postgres data
docker run --rm \
  -v palss_postgres_data:/data:ro \
  -v /opt/palss/backups:/backup \
  alpine:3 \
  sh -c "tar czf /backup/postgres_data_$(date +%Y%m%d%H%M%S).tgz -C /data ."
```

## セキュリティ注意
- `.env` は機密情報を含むため Git 管理しないこと（`.gitignore` で除外）。
