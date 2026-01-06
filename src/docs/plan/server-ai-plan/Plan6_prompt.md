あなたはSRE兼バックエンドテックリードです。PALSS System の処理中枢となるMCP（内部API）を“本物”に置き換えるために、Plan6「MCP本体の実装＆起動（FastAPI / 内部認証 / Supabase書き込み）」の手順書兼レポートを作成してください。

# 背景
- Plan4でdocker composeにより n8n/postgres/proxy を起動済み。mcpはダミー（http-echo等）で仮稼働している。
- Plan6で mcp を FastAPIアプリに置換し、n8nから内部トークン付きで呼べるようにする。
- MCPからSupabaseへ最低限の書き込み（例：eventsテーブルinsert）を通して、エンドツーエンドの“処理→保存”を成立させる。
- Secrets（SUPABASE_SERVICE_ROLE_KEY / MCP_INTERNAL_TOKEN 等）は必ずEC2のinfra/.envにのみ置き、Gitに入れない。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan6_MCP_Implementation_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan6の狙い：ダミーMCP→本物MCPへ置換し、Supabase保存まで通す）
2. 前提条件（Plan4/5完了、infra/.envでSecrets管理、docker compose運用）
3. MCPの最小仕様（今回のPlan6で実装するAPI）
   - GET /health → 200 {"ok":true}
   - POST /api/palss/handle → Header(X-Internal-Token)で内部認証、payload受信、Supabaseへinsert
   - ログ方針（構造化ログで event/ts/data を出す）
4. 作成/更新するファイル（mcp/配下）
   - mcp/app/main.py
   - mcp/requirements.txt
   - mcp/Dockerfile
   - （任意）mcp/README.md（起動・テスト）
5. 実装手順A：FastAPIコード（例を提示しつつ説明）
   - 環境変数：SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / INTERNAL_TOKEN
   - Token検証：一致しなければ401
   - 受信payloadをSupabaseへ保存（eventsテーブル例）
   - エラー時ログと500応答
   - ⚠️ Service Role Keyは絶対に漏洩させない注意
6. 実装手順B：requirements.txt / Dockerfile
   - fastapi, uvicorn, supabase SDK
   - python:3.11-slim など
7. Compose差し替え手順（infra/docker-compose.yml）
   - mcpサービスを build: ../mcp に置換
   - environmentでSUPABASE_URL/KEY/INTERNAL_TOKENを注入
   - 既存ダミーmcp定義の削除/置換方法を明記
8. infra/.env への追記（Secrets）
   - SUPABASE_URL=<...>
   - SUPABASE_SERVICE_ROLE_KEY=<...>
   - MCP_INTERNAL_TOKEN=<openssl rand -hex 32で生成>
   - 生成方法（opensslコマンド）と“固定する”ルール
9. 起動・ビルド手順（EC2）
   - docker compose up -d --build
   - docker compose ps
   - docker logs（mcp）
10. 動作確認（必須テスト）
   - /health が200
   - /api/palss/handle：トークン無し→401、トークン有り→200
   - curl例を提示（トークンはプレースホルダ）
11. Supabase側の最短テーブル準備（events例）
   - SQL例（eventsテーブル）
   - RLS/権限の注意（検証段階と本番段階での扱いを区別して記載）
12. よくある詰まりと対処
   - 500（テーブル無い、権限、URL/KEYミス）
   - n8nから呼ぶと失敗（内部ネットワーク名、ヘッダー名ミス）
   - サービスが起動しない（依存パッケージ、ポート）
13. 検証（Definition of Done）
   - MCPコンテナUp、/health OK
   - 内部トークンでhandle成功
   - Supabaseに1行保存される
   - ログで受信→保存が追える
14. 証跡（レポートに貼る/控えるべき証拠）
   - docker compose ps
   - mcpログ（トークン値やservice role keyはマスク）
   - Supabase側のinsert確認（件数/レコード例 ※個人情報は除く）
15. リスクと運用ルール（短く）
   - Service Role Keyはサーバのみ（フロント禁止）
   - INTERNAL_TOKENは定期ローテ戦略（後で）※今は固定優先
16. （重要）自分がやるべき事（この章はレポートの最後）
   - EC2/リポジトリで実施する作業チェックリスト
   - 完了条件
   - 最小報告テンプレ（例：MCP health OK / handle OK / Supabase insert OK）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- コマンドはコピペ可能に
- Secretsは絶対に生値を出さない（プレースホルダにする）
- ただしURL（n8n/app）などは生値でOK（secretではない）

# 追加要件（重要）
- “Plan6ではMCPを外部公開しない”方針を明記（n8n→mcpはdockerネットワーク内部で呼ぶ）
- 最終的にPlan7でWebhook→n8n→MCP→Supabaseの導線が完成することを前提に、ヘッダー名（X-Internal-Token）やエンドポイントパスはPlan7に使いやすい形で固定して書く
