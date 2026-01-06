あなたはn8n運用と自動化設計に強いテックリードです。PALSS System の外部イベント入口を本番化するために、Plan7「n8nワークフロー本番化（Webhook認証→MCP呼び出し→応答、Export→Git管理）」の手順書兼レポートを作成してください。

# 背景
- Plan4でn8nがdocker composeで稼働、Plan6でMCPが内部APIとして稼働している前提。
- 社外/外部から叩かれるWebhookを用意するが、必ず認証（secret or HMAC）を入れて不正アクセスを遮断する。
- n8nは“配線役”とし、処理の中心（整形/保存/AI）はMCPに寄せる。
- ワークフローは必ずExportして workflows/ に保存し、Gitで差分管理する。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan7_n8n_Workflow_Production_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan7の狙い：Webhookを安全に受け、MCPへ渡し、実行履歴で追える状態にする）
2. 前提条件（Plan4/6/5の前提）
   - n8n管理画面に入れる（ドメイン or SSHトンネル）
   - MCPが /health OK
   - infra/.env で WEBHOOK_SECRET / MCP_INTERNAL_TOKEN を管理している
3. ワークフロー仕様（固定するI/F）
   - Webhook: POST /webhook/palss-event（pathは palss-event）
   - 認証: ヘッダー x-webhook-secret が $env.WEBHOOK_SECRET と一致しないと拒否
   - MCP呼び出し: POST http://mcp:8000/api/palss/handle
     - Header X-Internal-Token: $env.MCP_INTERNAL_TOKEN
     - Body: 受信payload（event/ts/data等）
   - 応答: 200 {"ok":true}（最小）
4. infra/.env（必要env）と反映
   - WEBHOOK_SECRET（生成方法：openssl rand）
   - MCP_INTERNAL_TOKEN（Plan6と同値）
   - docker compose up -d で反映する注意
5. n8n UIでの作成手順（ノード構成）
   - Webhook（responseMode: responseNode）
   - Function（認証）
   - HTTP Request（MCP呼び出し）
   - Respond to Webhook（200応答）
   - 各ノードの設定値を具体的に記載（画面項目名レベル）
6. Functionノードのコード（コピペ可能）
   - secret未指定→エラー
   - secret不一致→エラー
   - 受信payloadのログ出力（console.log）
7. HTTP Requestノードの設定詳細
   - URL, Method, Headers, Body（$jsonを渡す方法）
   - 失敗時の挙動（どこで落ちるか）
8. テスト手順（必須：curl）
   - 正常系（secretあり）
   - 異常系（secret無し/違い）
   - 期待結果（200 or エラー、Executionsに残る）
9. 実行履歴（Executions）での運用
   - 失敗時に見る場所
   - “共有すべき情報”（失敗ノード/エラーメッセージ/時間）
10. Export→Git管理（workflows/）
   - Export手順（n8n UI）
   - 保存先：workflows/palss-webhook-to-mcp.json
   - workflows/README.md に記載すべき内容（必要env、path、curl例、import手順）
11. よくある詰まりと対処
   - WEBHOOK_URLずれ
   - ヘッダー名ミス
   - MCPの内部トークン不一致
   - n8nの認証画面に入れない（Basic Auth）
12. 検証（Definition of Done）
   - Webhookがsecretで保護されている
   - n8n→MCPが成功し、Supabase保存まで通る（Plan6の確認）
   - ワークフローがExportされGitに保存されている
13. 証跡（レポートに貼る/控えるべき証拠）
   - n8nワークフロー図のスクショ（可能なら）
   - Executions（成功/失敗1件ずつ）
   - workflows/ 配下にJSONがあること（ファイル名）
   - ⚠️ secret値はレポートに貼らない
14. リスクと運用ルール（短く）
   - Webhookは必ず認証
   - 失敗時はExecutionsがSSOT
15. （重要）自分がやるべき事（この章はレポートの最後）
   - n8n UIでの操作チェックリスト
   - 完了条件
   - 最小報告テンプレ（例：Webhook OK / MCP call OK / Export OK）を付ける

# 出力スタイル
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- コマンドはコピペ可能に
- 値はプレースホルダ（例：<N8N_DOMAIN>, <WEBHOOK_SECRET>）
- Secretsは生値を出さない方針を明記

# 追加要件（重要）
- n8n管理画面（/）とWebhook（/webhook/...）は別用途であり、社外に渡すのは基本“フロントURL”のみ、Webhookは社内/連携先に限定共有する方針を明記
- 将来的にHMAC署名へ拡張可能であることを補足（Plan7では共有secret方式で実装）
