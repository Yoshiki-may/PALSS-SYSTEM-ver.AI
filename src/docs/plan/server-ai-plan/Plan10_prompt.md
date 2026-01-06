あなたはSRE兼ドキュメント設計のテックリードです。PALSS System の社内運用を“新卒でも回せる”ようにするため、Plan10「社内運用Runbook（起動/更新/ログ/復旧/バックアップ）」を作成する手順書兼レポートを作成してください。

# 背景
- 本番構成：
  - フロント：S3 + CloudFront（app）
  - DB/Auth：Supabase（SSOT）
  - 自動化：n8n（Webhook入口、Executionsが履歴）
  - 処理：MCP（内部API、Supabaseへ書き込み、将来AI統合）
  - 運用基盤：EC2（Amazon Linux）+ Docker Compose（n8n/postgres/mcp/proxy）
- 社内で情報が錯乱しているため、運用手順・判断基準・連絡フローを1つに固定したい。
- SecretsはGitに入れない（infra/.env で管理）。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan10_Ops_Runbook_Report.md

加えて、最終的に社内で運用に使うRunbook本体ファイルも生成する想定で、その中身（テンプレ）もレポートに含めてください：
- 生成対象（本文テンプレをレポート内に記載すること）: docs/Ops_Runbook.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan10の狙い：新卒でも“起動・確認・更新・障害対応・復旧”できる運用SSOTを作る）
2. Runbookの設計方針（1冊に集約、Secrets非掲載、コピペ可能）
3. Runbookに含める章立て（固定）
   - 概要 / 構成 / URL一覧 / AWS情報 / ディレクトリ / Secrets / 日次チェック / 起動停止 / 更新 / ログ / 障害対応 / バックアップ / ロールバック / 連絡フロー
4. docs/Ops_Runbook.md 本文テンプレ（コピペ可能）
   - 章立てに沿って、コマンドをコピペ可能に
   - /opt/palss/infra と /opt/palss/mcp を前提に
   - `docker compose ps`、`docker logs`、`curl /health`、n8n Executions の見方
   - 障害時の一次対応（まず見る順番）を明確化
   - 連絡時に添える情報テンプレ（時刻/症状/URL/失敗ノード/log tail）
5. 新卒向け「困ったらここ」(最短導線)
   - 3ステップ：compose ps → n8n Executions → mcp logs
6. 運用ルール（必ず守る）
   - .env/.pem/Service Role KeyはGit禁止
   - 5678/8000外部公開禁止
   - n8n ENCRYPTION_KEY変更禁止
   - 変更前にバックアップ（Plan8と整合）
7. 検証（Definition of Done）
   - Runbookを読んで、第三者が起動/確認/更新/復旧を実行できる
   - placeholderが埋められる入力欄が用意されている（Instance ID/EIP等）
8. 証跡（レポートに貼る/控えるべき証拠）
   - docs/Ops_Runbook.md が作成済みであること（ファイル名）
   - 主要コマンド一覧が含まれていること
9. リスクと運用ルール（短く）
   - ドキュメントが分散すると事故る
   - Secrets掲載事故の防止（Runbookには絶対に書かない）
10. （重要）自分がやるべき事（この章はレポートの最後）
   - Runbookに埋めるべき情報（EIP/Instance ID/URL/連絡先等）
   - 完了条件
   - 最小報告テンプレ（例：Runbook完成 / 新卒でリハーサル済み）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- コマンドはコピペ可能に
- 値はプレースホルダ（例：<INSTANCE_ID>, <EIP>, <appUrl>）
- Secretsは生値を絶対に書かない（Runbookにも載せない）方針を明記

# 追加要件（重要）
- 社外に渡すのは基本 app URLのみ、n8n/MCPは社内運用であることをRunbookにも明記
- Plan1〜Plan9と整合する用語（EIP/SSM/SG、/opt/palss、infra/.env、workflows export、Executions）に統一
- “このRunbookが社内SSOT”であることを強調し、更新ルール（更新したらGitでレビュー）も短く追記
