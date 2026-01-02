あなたはSRE兼テックリードです。PALSS System を社外に渡せる形にするために、Plan5「ドメイン & HTTPS（社外に渡すURLを固定）」の手順書兼レポートを作成してください。

# 背景
- フロントは S3 + CloudFront（SPA配信）
- 自動化は n8n（EC2上Docker）
- MCPは原則外部公開しない（内部API）
- 現状「独自ドメインが未確定」な可能性があるため、ドメイン無しの暫定運用（SSHトンネル等）と、ドメイン有りの正攻法（app/n8nサブドメイン）を両方示す必要がある。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan5_Domain_HTTPS_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan5の狙い：社外に渡すURLを固定し、HTTPSで安全に提供する）
2. URL設計（推奨：サブドメイン方式）
   - app.<domain> → CloudFront
   - n8n.<domain> → EC2（Caddyで443終端）
   - mcpは原則非公開（必要時のみmcp.<domain>を検討）
3. 分岐A：独自ドメイン無し（暫定運用）
   - フロント：cloudfront.net URLで暫定提供
   - n8n：外部公開せず、SSHトンネル/SSMポートフォワードで管理
   - SSHトンネル具体例（Windows PowerShell）
   - 暫定運用のリスクと“いつまでにドメインに寄せるべきか”
4. 分岐B：独自ドメイン有り（正攻法）
   4.1 フロント（CloudFront）を app.<domain> にする手順
       - ACM証明書は us-east-1 で作る理由（CloudFront要件）
       - DNS validation（CNAME）手順（Route53の場合/他DNSの場合）
       - CloudFrontのAlternate domain (CNAMEs) 設定
       - SPAフォールバック（403/404→/index.html）設定
       - DNS：app.<domain> をCloudFrontへ向ける（Route53 Alias or CNAME）
       - 検証項目（/ と /dashboard 等）
   4.2 n8n（EC2）を n8n.<domain> にする手順
       - DNS：n8n.<domain> → EC2 EIP（Aレコード）
       - SG：80/443を開ける（必要最小）※22は自分IPのみ
       - Caddyfileをドメイン形式に変更（n8n.<domain> reverse_proxy n8n:5678）
       - n8nの環境変数（N8N_HOST, N8N_WEBHOOK_URL, N8N_PROTOCOL 等）を本番URLに合わせる
       - docker compose up -d で反映
       - ブラウザで https://n8n.<domain> が開ける（Basic Auth確認）
5. セキュリティ最低ライン（Plan5で必ず満たす）
   - n8n: Basic認証、強固パス、可能ならIP制限（社内のみ）
   - WebhookはPlan7でsecret/HMAC必須と予告
   - 5678/8000は外部公開しない（443経由に寄せる）
6. 検証（Definition of Done）
   - app.<domain> がHTTPSで表示（SPAもOK）
   - n8n.<domain> がHTTPSで表示（管理可能）
   - URLが固定され、社外/社内に配れる
7. 証跡（レポートに貼る/控えるべき証拠）
   - CloudFront Distribution ID / Domain
   - ACM証明書（ARN）※値はマスクしてOK
   - DNSレコード一覧（app/n8n）
   - n8nのWEBHOOK_URL設定値（生値は出してよいが、secretは出さない）
8. リスクと運用ルール（短く）
   - ドメイン無しでn8nを外部公開する危険性
   - CloudFront証明書リージョン要件（us-east-1）
   - DNS反映の時間差（TTL）
9. （重要）自分がやるべき事（この章はレポートの最後）
   - ドメイン無し/有りのどちらを選ぶかの意思決定チェック
   - 実施する作業をチェックボックスで列挙
   - 完了条件（URLが開ける）を併記
   - 最小報告テンプレ（例：appURL= / n8nURL= / HTTPS=OK）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- 値はプレースホルダ（例：<domain>, <cloudfront_domain>, <EIP>）
- Secrets（.env、service role key、webhook secret、internal token）は生値を出さない注意を明記

# 追加要件（重要）
- “社外に渡すのは基本 app URLのみ。n8nは管理用で社内向け”の原則を明確にする
- n8nを社内のみアクセスにしたい場合の方法（IP制限/SSHトンネル/Cloudflare Access等）を補足として短く記載
