# Reports-plan5_0103

SSOT（確定情報）
- Repo root: C:\Users\brain\Documents\PALSS-SYSTEM2
- Branch: chore/backup
- EC2: Palss-server（Amazon Linux 2023）
- Instance ID: i-059c8de93b970739d
- EIP: 3.114.125.86
- Infra path: /opt/palss/infra
- Docker/Compose/Buildx: Docker 25.0.13 / Compose v5.0.1 / Buildx v0.30.1
- 起動サービス（Plan4継続）
  - caddy: caddy:2.7（80/443公開）
  - n8n: n8nio/n8n:1.77.x（127.0.0.1:5678->5678）
  - postgres: postgres:16（internal 5432）
  - mcp: infra-mcp（127.0.0.1:8000->8000）
- 仮ドメイン（nip.io）で n8n を公開
  - 公開URL: https://n8n.3.114.125.86.nip.io
  - Let’s Encrypt（http-01）で証明書取得済み
- フロントは CloudFront の仮ドメインで配信
  - https://d1f764cjfvq2kz.cloudfront.net
- n8n Webhook 疎通確認済み（Test/Production）
  - Test URL: https://n8n.3.114.125.86.nip.io/webhook-test/palss
  - Production URL: https://n8n.3.114.125.86.nip.io/webhook/palss
  - PowerShell: Invoke-RestMethod で "Workflow was started" を確認

1. はじめに：Plan5の目的を1分で理解する
Why:
- 外部の相手に渡すURLを「固定」し、HTTPSで安全に提供するためです。
- HTTPのみだと盗聴や改ざんのリスクがあるため、証明書（Let’s Encrypt）でHTTPS化します。
- nip.io はドメイン未購入の暫定手段として、IPからDNSを自動解決できるため採用しています。

How:
- CaddyでHTTPS終端を行い、n8nに reverse proxy します。
- 443/TCPを公開し、証明書自動取得（http-01）を使います。

How to verify:
- https://n8n.3.114.125.86.nip.io にブラウザでアクセスし、n8n UIが表示されることを確認します。

2. システム構成図（テキスト）
```
Internet
  ├─ CloudFront (S3) -> https://d1f764cjfvq2kz.cloudfront.net
  └─ EC2 (Caddy) -> https://n8n.3.114.125.86.nip.io
       ├─ n8n (127.0.0.1:5678)
       ├─ postgres (internal 5432)
       └─ mcp (internal 8000, 외部非公開)
```
意図:
- CloudFront はフロント配信用。
- EC2 は n8n 管理用入口。
- mcp は内部専用で外部公開しない。

3. Plan5のDone定義（DoD）
Why:
- 外部公開の最低ラインを明確化するため。

How / How to verify:
- HTTPSで外部からn8nに到達できる。
- Let’s Encrypt の証明書取得が成功している。
- Webhookが外部から叩ける（Test/Productionとも）。
- EC2内疎通（curl / docker compose ps）で正常を確認できる。

4. 実際にやった手順（Why/How/Verify）
4-1. Caddyfile を nip.io 用に設定
Why:
- nip.io ドメインで証明書を取得し、HTTPS終端をCaddyに任せるため。
How:
- Caddyfile のサイトアドレスを `n8n.3.114.125.86.nip.io` に設定。
例（抜粋）:
```text
n8n.3.114.125.86.nip.io {
  reverse_proxy 127.0.0.1:5678
}
```
Verify:
- Caddyログに証明書取得成功のログが出ることを確認。

4-2. docker-compose.yml で 443/TCP を公開
Why:
- HTTPS通信を受けるため。
How:
- Caddyのportsに 443:443 を追加（または有効化）。
例:
```yaml
ports:
  - "80:80"
  - "443:443"
```
Verify:
- `docker compose ps` で caddy が Up になっている。

4-3. Caddyログで証明書取得成功を確認
Why:
- Let’s Encrypt が成功したことを証跡として残すため。
How / Verify（EC2）:
```bash
docker compose logs --tail=200 caddy
```
例（抜粋）:
```text
certificate obtained successfully (example)
```

4-4. 疎通確認（EC2内）
Why:
- n8n と reverse proxy がEC2内で動作することを確認するため。
How / Verify（EC2）:
```bash
curl -I http://127.0.0.1:5678/
curl -I https://n8n.3.114.125.86.nip.io/
```
例:
- `HTTP/1.1 200 OK`

4-5. n8n Webhook の作り方（新卒向け）
Why:
- 外部からWebhookを受けてワークフローを動かすため。
How:
- n8n UIで新規ワークフロー作成。
- 「Webhook」ノードを追加。
- Path に `palss` を設定。
- Test URL と Production URL を確認。
Verify:
- PowerShell で疎通確認（Invoke-RestMethod）。

5. つまずきポイント集（問題→原因→対処）
5-1. 443/TCP未公開で ERR_CONNECTION_REFUSED
- 原因：Caddyの443が公開されていない。
- 対処：docker-compose.yml で 443:443 を有効化。

5-2. auto_https off でHTTPS無効化
- 原因：Caddyfileの設定でHTTPSが無効化されていた。
- 対処：auto_httpsを無効化しない設定に戻す。

5-3. IP直打ちHTTPSで ERR_SSL_PROTOCOL_ERROR
- 原因：証明書は nip.io ドメイン向けで、IP直打ちはSNI不一致。
- 対処：必ず `https://n8n.3.114.125.86.nip.io` でアクセス。

5-4. PowerShellのcurl罠（エイリアス問題）
- 原因：PowerShellの `curl` は `Invoke-WebRequest` のエイリアス。
- 対処：`Invoke-RestMethod` を使用。

5-5. Webhook URLの違い
- `/webhook-test/` はテスト用、`/webhook/` は本番用。
- 本番疎通は `/webhook/` で確認する。

6. 最終確認の証跡（コピペで再現できるコマンド）
6-1. EC2 側
実行場所：EC2（SSH/SSM）
```bash
cd /opt/palss/infra
docker compose ps
docker compose logs --tail=200 caddy
curl -I http://127.0.0.1:5678/
curl -I https://n8n.3.114.125.86.nip.io/
```

6-2. ローカル（PowerShell）
```powershell
Invoke-RestMethod -Method POST -Uri "https://n8n.3.114.125.86.nip.io/webhook/palss" -Body @{ ping = "ok" }
```
期待例:
```text
Workflow was started
```

7. 共有用URL（社外に渡すもの）
- n8n: https://n8n.3.114.125.86.nip.io
- フロント: https://d1f764cjfvq2kz.cloudfront.net

8. 次のPlan（Plan6候補）
- n8n → mcp の内部連携を本実装（mcp:8000 を内部接続で使用）。

用語集（短く）
- n8n: ワークフロー自動化ツール。
- Caddy: HTTPS終端とreverse proxyを担当するWebサーバ。
- Let’s Encrypt: 無料のTLS証明書発行サービス。
- nip.io: IPからドメインを自動解決するDNSサービス。
- SNI: TLSでドメイン名を識別する仕組み。
- Webhook: 外部からのHTTPリクエストで処理を起動する仕組み。

社内共有用：最小テンプレ
Plan5=OK / n8nHTTPS=https://n8n.3.114.125.86.nip.io / Front=https://d1f764cjfvq2kz.cloudfront.net
