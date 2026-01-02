あなたはSRE兼運用設計のテックリードです。PALSS System を社外に渡しても“詰まない”状態にするために、Plan8「社外納品前チェック（Go/No-Go、監視・バックアップ・ロールバック最低ライン）」の手順書兼レポートを作成してください。

# 背景
- フロント：S3 + CloudFront（社外が触るのは基本ここ）
- DB/Auth：Supabase（SSOT）
- 自動化：n8n（Webhook入口、Executionsが履歴）
- 処理：MCP（内部API、Supabase書き込み）
- EC2 + Docker Compose で運用（n8n/postgres/mcp/proxy）
- 納品直前に“判断基準”と“最低限の復旧策”を固定し、社内の情報錯乱を止めたい。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan8_GoNoGo_Monitoring_Backup_Rollback_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan8の狙い：納品前のGo/No-Go判断と、最低限の運用安全網を作る）
2. “社外に渡す対象”の整理
   - 社外：app（フロントURL）
   - 社内：n8n管理、MCP、infra（原則非公開）
   - Webhook共有先の範囲（社内/連携先のみ）
3. Go/No-Goチェックリスト（必須：YES/NOで埋められる形式）
   3.1 入口/認証
   3.2 データ永続（リロードして消えない）
   3.3 自動化導線（Webhook→n8n→MCP→Supabase）
   3.4 セキュリティ最低ライン（SG/Secrets/外部公開範囲）
   3.5 運用最低ライン（ログ/バックアップ/復旧）
4. 最小監視（“落ちたら気づける”）
   - docker restart policy の確認（restart: unless-stopped）
   - 日次チェック（docker compose ps / MCP /health / n8n Executions）
   - 監視を強化する場合の候補（CloudWatch Logs/Alarms等）は補足に留める
5. バックアップ（“戻せる”最小ライン）
   - 優先順位：n8n DB（postgres）/ n8n ENCRYPTION_KEY / workflows export / MCPコード / EBS snapshot
   - EBSスナップショット手順（AWSコンソール）
   - （任意）postgres dump コマンド例と保存先注意
6. ロールバック（“壊したら戻す”）
   - 対象：MCP / n8n image / workflows JSON / フロント（S3のdist）
   - バージョン固定の推奨（latest運用の危険）
   - 戻し方の最短手順（tag/commit控え、composeタグ戻し、workflow import戻し）
7. 障害時の一次対応フロー（新卒向け）
   - まず見る：docker compose ps → n8n Executions → docker logs mcp → caddy → postgres
   - “切り分け表”（症状→見る場所→次アクション）
8. 検証（Definition of Done）
   - Go/No-Goが埋められ、Noなら理由と対策が書ける
   - バックアップ手段が存在（納品前スナップショット実施）
   - ロールバック手順が決まっている
9. 証跡（レポートに貼る/控えるべき証拠）
   - Go/No-Goの記入済みテンプレ（空欄でもよいが枠は必須）
   - Snapshot実施記録（Snapshot ID）
   - docker compose ps の出力
   - n8n Executions成功/失敗の確認（スクショ推奨）
10. リスクと運用ルール（短く）
   - Secrets漏洩 / Webhook公開 / latest更新事故 / ディスク枯渇
   - 最低限のルール（.envはGit禁止、5678/8000は外部公開しない等）
11. （重要）自分がやるべき事（この章はレポートの最後）
   - 納品前に実施するチェックをチェックボックス化
   - 完了条件（Go=YES、スナップショットID控え済み 等）
   - 最小報告テンプレ（例：Go/No-Go結果 / SnapshotID / 主要URL稼働）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- チェックリストはそのまま運用で使える形式（Markdownのチェックボックス）
- Secretsは生値を出さない（プレースホルダ）
- 値はプレースホルダ（例：<SnapshotId>, <appUrl>）

# 追加要件（重要）
- “納品前に必ず1回スナップショット”を強く推奨し、やり方を新卒でも迷わないレベルで書く
- 監視は過剰に作り込まず、まず“気づける・戻せる”を最短で満たす方針にする
