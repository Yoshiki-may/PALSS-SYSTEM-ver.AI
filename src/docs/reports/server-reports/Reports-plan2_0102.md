Plan2：Docker/Compose/Buildx 整備レポート（Amazon Linux 2023）

1. 目的（Plan2の狙い）
Docker/Compose/Buildx を整備し、/opt/palss の docker-compose.yml を起動できる状態にする。/opt/palss 固定運用の前提を固める。

2. 実行環境（わかる範囲）
- Instance：<INSTANCE_NAME/ID>
- Region：ap-northeast-1 (Tokyo)
- OS：Amazon Linux 2023
- uname -a：Linux ip-172-31-9-69.ap-northeast-1.compute.internal 6.1.158-180.294.amzn2023.x86_64 ...
- ログインユーザー：ec2-user

2-0. 追記：Instance 情報の確定（SSOT）
- Instance：Palss-server / i-059c8de93b970739d

2-1. 実行環境のSSOT補完（参照）
- Instance Name：Palss-server
- Instance ID：i-059c8de93b970739d
- EIP：3.114.125.86
- Security Group：sg-0ff6b2c0c6c87e614（22=MyIP/32, 80/443=0.0.0.0/0）
- VPC / Subnet：<VPC_ID> / <SUBNET_ID>（Plan1の記録を参照）
- IAM Role（SSM）：palss-ssm-role（AmazonSSMManagedInstanceCore）

2-1a. 追記：VPC/Subnet の確定（SSOT）
- VPC / Subnet：vpc-09d92a3fbd196dfa6 / subnet-0419b15b419d0723a

2-2. 接続手段と復旧導線（Plan2に絡む範囲）
- 接続：SSH または SSM（Session Manager）
- 再起動後の復旧：EIPでSSH再接続、またはSSMで復旧（SSMが有効であることが前提）

3. 実施ログ（実コマンドと結果）
- 初期状態
  - docker: not found
  - docker compose: not found
  - Unit docker.service could not be found.

- OS更新
  - sudo dnf update -y
  - Complete!（エラーなし）

- Docker導入
  - sudo dnf install -y docker
  - docker version → Docker version 25.0.13, build 0bab007

- Dockerサービス起動
  - sudo systemctl enable --now docker
  - systemctl status docker → Active: active (running) ...

- グループ確認
  - groups
  - ec2-user adm wheel systemd-journal docker

- Compose導入
  - docker compose version → Docker Compose version v5.0.1
  - /usr/local/lib/docker/cli-plugins/docker-compose が存在

- /opt/palss 構成
  - Caddyfile / deploy.md / docker-compose.yml / mcp/ Dockerfile / app.py / requirements.txt

- .env 作成と権限
  - chmod 600 .env
  - POSTGRES_USER=palss
  - POSTGRES_DB=palss
  - N8N_HOST=3.114.125.86
  - N8N_PROTOCOL=http

- compose config
  - docker compose config → OK

- compose up停止事象
  - docker compose up -d --build
  - エラー：compose build requires buildx 0.17 or later
  - docker buildx version → 0.12.1

3-1. インストール経緯と確認コマンド補強（EC2）
実行場所：EC2（SSH/SSM）
```bash
which docker
docker --version
docker compose version
docker buildx version
systemctl is-enabled docker
systemctl status docker --no-pager
groups
```
補足：docker group 反映には再ログインが必要な場合がある。

3-2. docker compose プラグインの所在確認（EC2）
実行場所：EC2（SSH/SSM）
```bash
ls -la /usr/local/lib/docker/cli-plugins/
echo $PATH
```

3-3. “version obsolete” 警告の補足
composeの設定に `version:` がある場合、警告が出ることがあるが動作には直ちに影響しない。将来的な非推奨回避のため、運用が落ち着いたら削除を検討する。

3-4. /opt/palss の配置確認（EC2）
実行場所：EC2（SSH/SSM）
```bash
cd /opt/palss
ls -la
tree -L 2 || find . -maxdepth 2 -type f
```

4. つまずきポイントと原因
- buildx バージョンが 0.17 未満（0.12.1）で compose build が停止。
- 既存の buildx plugin が古く、compose build 要件を満たしていなかった。

4-1. 公開ポート設計と理由（短く）
- 公開：80（Caddy 経由で HTTP 受付）
- 非公開：5678(n8n), 8000(mcp), 5432(pg) は内部のみ
- SGは当面 443 を閉じる選択肢、または将来HTTPS化で再度開放する方針

5. 解決手順（確定版）
5-1. buildx を v0.30.1 に更新
- 事前に既存の buildx を退避（必要なら）
  - sudo mv /usr/local/lib/docker/cli-plugins/docker-buildx /usr/local/lib/docker/cli-plugins/docker-buildx.bak

- v0.30.1 を配置
  - sudo curl -L -o /usr/local/lib/docker/cli-plugins/docker-buildx \
    https://github.com/docker/buildx/releases/download/v0.30.1/buildx-v0.30.1.linux-amd64

- sha256 検証（必須）
  - curl -L -o /tmp/buildx.sha256 \
    https://github.com/docker/buildx/releases/download/v0.30.1/buildx-v0.30.1.linux-amd64.sha256
  - (Get-FileHash -Algorithm SHA256 /usr/local/lib/docker/cli-plugins/docker-buildx).Hash
  - /tmp/buildx.sha256 の値と一致することを確認

- 実行権限付与
  - sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-buildx

- 確認
  - docker buildx version → v0.30.1

5-1a. sha256 検証（Linux手順、EC2で実施）
実行場所：EC2（SSH/SSM）
```bash
cd /usr/local/lib/docker/cli-plugins
sha256sum docker-buildx
cat /tmp/buildx.sha256
```
補足：sha256sum の出力と /tmp/buildx.sha256 の値が一致することを確認する。

5-2. compose up を再実行
- docker compose up -d --build

5-3. 成功確認
- docker buildx version
- docker compose version
- docker compose ps
- docker ps

5-4. compose up 後の状態確認（EC2）
実行場所：EC2（SSH/SSM）
```bash
docker compose ps
docker ps
curl -I http://127.0.0.1/
```
想定ポイント：caddy / n8n / postgres / mcp が Up 表示になっていること。

5-5. n8n HTTP運用の注意（Plan2内）
- N8N_PROTOCOL=http の場合、WEBHOOK_URL は http://<EIP>/ に合わせる。
- N8N_SECURE_COOKIE は http 運用では false が必要。
- 機密値は(伏字)で管理し、本文には記載しない。

5-6. n8n 設定ファイル権限の注意
- n8n の設定ファイル権限が 0644 で警告が出る場合は 0600 に調整する。
実行場所：EC2（SSH/SSM）
```bash
chmod 600 <N8N_CONFIG_FILE>
```

5-6a. 追記：n8n config 実パスの確定
- /home/node/.n8n/config

5-6b. 追記：コンテナ内での権限修正（推奨）
実行場所：EC2（SSH/SSM）
```bash
docker compose exec n8n sh -lc 'chmod 600 /home/node/.n8n/config && ls -l /home/node/.n8n/config'
```
補足：必要に応じて N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS の設定も検討する。

5-7. CaddyのHTTPS運用方針（Plan2）
- Plan2ではHTTP(:80)運用に寄せ、:443は一旦コメントアウトしている。
- 外部公開はPlan5でHTTPS確定後に行う。

5-8. ローカル → EC2 資材転送（/opt/palss 配置）
実行場所：ローカルWindows（PowerShell）
```powershell
scp -i "<KEY_PATH>\\palss-ec.pem" -r ".\\palss\\" ec2-user@3.114.125.86:/opt/
```
実行場所：EC2（SSH/SSM）
```bash
sudo mv /opt/palss /opt/palss.bak
sudo mv /opt/palss /opt/palss
sudo chown -R ec2-user:ec2-user /opt/palss
ls -la /opt/palss
```
補足：大容量や差分同期が必要な場合は rsync を使用。

5-8b. 追記：安全な切替手順（/opt/palss_new を使う）
実行場所：ローカルWindows（PowerShell）
```powershell
scp -i "<KEY_PATH>\\palss-ec.pem" -r ".\\palss\\" ec2-user@3.114.125.86:/opt/palss_new
```
実行場所：EC2（SSH/SSM）
```bash
sudo mv /opt/palss /opt/palss.bak
sudo mv /opt/palss_new /opt/palss
sudo chown -R ec2-user:ec2-user /opt/palss
```

5-8a. rsync 例（ローカルWindows → EC2）
実行場所：ローカルWindows（PowerShell）
```powershell
rsync -av -e "ssh -i <KEY_PATH>\\palss-ec.pem" .\\palss\\ ec2-user@3.114.125.86:/opt/palss/
```

5-9. Plan2の最終到達状態（実績）
- caddy / n8n / postgres / mcp が Up
- curl -I http://127.0.0.1/ が 200/3xx（Caddy経由OK）
- ブラウザで http://3.114.125.86/ から n8n UI 到達（HTTP運用整合済み）

6. DoD（完了条件）
- docker version が取得できる
- docker compose version が取得できる
- docker buildx version が v0.30.1 である
- docker compose up -d --build が成功する
- docker compose ps / docker ps で稼働確認できる

6-1. DoD 追記（運用確認）
- curl -I http://127.0.0.1/ が 200 または 3xx を返す
- docker compose logs --tail=200 でログ取得できる
- systemctl is-enabled docker が enabled を返す

6-2. DoD 追記（E2E/運用）
- ブラウザで http://3.114.125.86/ に到達できる
- 任意：外部Webhook疎通（外部 → Caddy → n8n）で 200 を確認
- 監視・障害対応の最低限コマンドが実行できる
実行場所：EC2（SSH/SSM）
```bash
docker compose logs --tail=200
docker compose restart
ss -ltnp
```

7. 証跡（保存指示）
- uname -a / /etc/os-release の出力
- docker version / docker compose version / docker buildx version の出力
- docker compose ps / docker ps の出力
- buildx v0.30.1 の sha256 検証結果
- compose up エラー画面（buildx 0.17 未満のメッセージ）

7-1. 証跡の保存先（提案）
- 保存先：src/docs/reports/server-reports/attachments/plan2/
- ファイル名例：
  - 01_env_uname_osrelease.txt
  - 02_versions_docker_compose_buildx.txt
  - 03_compose_ps_docker_ps.txt
  - 04_buildx_sha256.txt
  - 05_compose_up_error_buildx.png

7-2. スクショ/ログの粒度
- compose up エラー（buildx不足）画面
- docker compose ps / docker ps の稼働状況
- Session Manager または SSH のログイン証跡（必要なら）

7-3. 証跡の保存指示（ファイル名まで固定）
- 保存先：src/docs/reports/server-reports/attachments/plan2/
- 例：
  - 06_http_caddy_ok.txt（curl -I http://127.0.0.1/）
  - 07_browser_n8n_ok.png（http://3.114.125.86/ の到達画面）
  - 08_compose_logs_tail200.txt（docker compose logs --tail=200）
  - 09_ss_ltnp.txt（ss -ltnp）

8. 次に自分がやること（チェックリスト）
- [ ] buildx v0.30.1 を配置し、sha256 検証済み（完了条件：sha256 一致）
- [ ] docker buildx version が v0.30.1 を表示（完了条件：バージョン確認OK）
- [ ] docker compose up -d --build を再実行（完了条件：エラーなしで起動）
- [ ] docker compose ps / docker ps で稼働確認（完了条件：対象サービスが Up）
- [ ] 証跡を保存（完了条件：出力ログ/スクショを保存済み）

8-1. 追記チェックリスト（運用確認）
- [ ] curl -I http://127.0.0.1/ で到達確認（完了条件：200/3xx）
- [ ] docker compose logs --tail=200 でログ取得（完了条件：必要ログが採取できる）
- [ ] systemctl is-enabled docker が enabled（完了条件：再起動後も自動起動）

8-2. 追記チェックリスト（E2E/運用）
- [ ] ブラウザで http://3.114.125.86/ 到達（完了条件：n8n UI が表示）
- [ ] 任意：Webhook疎通（外部 → Caddy → n8n）確認（完了条件：200）
- [ ] 障害対応コマンド実行（完了条件：logs/restart/ss の実行が可能）

9. 最小報告テンプレ
Docker=25.0.13 / Compose=v5.0.1 / Buildx=v0.30.1 / ComposeUp=<OK/NG> / PS=<OK/NG>

9-1. 最小報告テンプレ（HTTP到達確認を追加）
Docker=25.0.13 / Compose=v5.0.1 / Buildx=v0.30.1 / ComposeUp=<OK/NG> / PS=<OK/NG> / HTTP127=<OK/NG>
