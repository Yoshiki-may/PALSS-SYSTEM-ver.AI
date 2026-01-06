あなたはSRE兼テックリードです。PALSS System 本番環境の“再現可能な型”を作るために、Plan4「Infra雛形（docker-compose + reverse proxy）を確定して起動し、EC2内疎通まで通す」手順書兼レポートを作成してください。

# 背景
- Plan2でEC2にDocker/Composeを導入済み、Plan3でリポジトリ構成（infra/mcp/workflows/docs）を確定済みの前提。
- このPlan4では、n8n / postgres / mcp / reverse proxy（Caddy推奨）をDocker Composeで起動し、
  まず“EC2内で動くこと”を確認する（外部公開はPlan5で実施）。
- MCPはPlan6で本実装に置き換えるため、Plan4ではダミー（http-echo等）でも良い。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan4_Infra_Compose_Boot_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan4の狙い：composeで“本番の型”を作り、EC2内疎通を通す）
2. 前提条件（Plan2/3が整っていること、作業ディレクトリ）
   - EC2側：/opt/palss/infra を推奨
   - ローカル編集→EC2反映（git clone/scp）のどちらでも良いが、どの方法でも成立する説明
3. 作成するファイル一覧（infra/配下）
   - infra/docker-compose.yml
   - infra/Caddyfile（ドメイン無しの暫定版）
   - infra/.env.example
   - infra/README.md（起動・疎通・更新・ログ）
4. docker-compose.yml（最小構成）
   - postgres（n8n用、volume永続）
   - n8n（postgres接続、N8N_ENCRYPTION_KEY固定、Basic Auth有効）
   - mcp（Plan4ではダミーでOK、Plan6でbuild置換予定と明記）
   - caddy（80/443公開、Caddyfileマウント、volume永続）
   - restart: unless-stopped を全サービスに
   - volume定義（pgdata, n8n_data, caddy_data, caddy_config）
5. Caddyfile（ドメイン無しの暫定）
   - :80 で受けて /n8n を n8n:5678 に、/mcp を mcp:8000 に reverse_proxy
   - 目的は“EC2内で入口が動く確認”と明記
6. .env.example（必須変数）
   - N8N_DB_PASSWORD, N8N_ENCRYPTION_KEY, N8N_BASIC_USER, N8N_BASIC_PASS
   - N8N_HOST, N8N_WEBHOOK_URL（Plan5で本番URLに合わせる注記）
   - （Plan6用に）SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, MCP_INTERNAL_TOKEN はプレースホルダで記載だけしておく
7. 起動手順（EC2）
   - /opt/palss/infra に配置
   - .env.example → .env 作成（Git禁止）
   - openssl rand で ENCRYPTION_KEY 生成
   - docker compose up -d
   - docker compose ps
8. 疎通確認（EC2内）
   - n8nが起動していること（ログ/レスポンス）
   - mcp（ダミー）が応答すること
   - caddyが起動していること（ログ）
   - 可能なら http://localhost/n8n 形式で確認（外部公開せずEC2内で）
9. よくある詰まりと対処
   - ENCRYPTION_KEY未設定/変更
   - DB接続ミス
   - Caddyfile文法ミス
   - volume肥大・容量不足（df -h の確認）
10. 検証（Definition of Done）
   - 4サービスがUp
   - n8nがpostgresを使用（設定確認）
   - EC2内で /n8n /mcp が応答（curl/wgetでOK）
11. 証跡（レポートに貼る/控えるべき証拠）
   - docker compose ps の出力
   - 主要ログ（n8n/caddy/mcp/postgresのtail）
   - 生成したENCRYPTION_KEYは値そのものは貼らず“存在する/固定した”事実のみ記録（漏洩防止）
12. リスクと運用ルール（短く）
   - n8nは5678直公開しない（443に寄せる）
   - .envは絶対コミットしない
   - n8n ENCRYPTION_KEYは変更禁止
13. （重要）自分がやるべき事（この章はレポートの最後）
   - EC2上で実施する作業をチェックボックスで列挙
   - 完了条件（期待する出力）を併記
   - 最小報告テンプレ（例：compose=Up / n8n OK / caddy OK / mcp dummy OK）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- コマンドはコピペ可能に
- 値はプレースホルダ（例：<DOMAIN>, <EIP>）にし、Secretsは絶対に生値を出さない方針を書く

# 追加要件（重要）
- Plan5でドメイン/HTTPSを本番化する前に、Plan4は“EC2内で動く”ことが目的であると明確にする
- Plan6でmcpが本実装に置換されることを明記し、composeのmcp定義を差し替え可能にしておく注記を書く
