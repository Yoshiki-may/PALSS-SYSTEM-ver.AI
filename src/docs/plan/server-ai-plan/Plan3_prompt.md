あなたはSRE兼テックリードです。PALSS System 本番環境の「コードと運用資産の置き場所」を固定し、社内共有と新卒オンボーディングを成立させるために、Plan3「リポジトリ構成の確定（infra / mcp / workflows / docs）」を実施する手順書兼レポートを作成してください。

# 背景
- 本番は EC2 + Docker Compose で n8n / postgres / mcp / proxy を運用する。
- ワークフロー（n8n）や運用手順が散らばると情報が錯乱するため、フォルダ構造でSSOTを作る。
- 秘密情報（.env、鍵、Service Role key等）がGitに入る事故を防ぐ必要がある。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan3_Repo_Structure_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan3の狙い：置き場所固定で“迷子ゼロ”と“漏洩事故ゼロ”）
2. 採用するフォルダ構造（確定版）
   - ルート直下に infra/ mcp/ workflows/ docs/ を置く
   - 各フォルダの役割を1行で説明
   - 推奨ツリー（例）
3. ルール（必ず守る）
   - SecretsはGitに入れない（.env / *.pem / service role key など）
   - n8nワークフローは必ずExportして workflows/ に保存し、Gitで差分管理
   - 運用は docs/ に一本化（Runbook/納品パック/CEO1枚）
4. 手順A：フォルダ作成（ローカル/EC2両対応）
   - Windows PowerShell例
   - EC2 bash例（/opt/palss 配下の配置ポリシーも注記）
5. 手順B：.gitignore を最初に固める（事故防止）
   - 最低限入れるべき項目（.env, *.pem, node_modules, dist, __pycache__, volumes, logs 等）
   - “git statusに出ないこと”の確認手順
6. 手順C：ルートREADME.md（入口）を作る
   - 構造の説明
   - Quick Start（EC2での起動手順へのリンク）
   - 「Secretsはコミット禁止」の明記
7. 手順D：infra/.env.example の作法
   - 必要なenvを一覧化し、値はプレースホルダ
   - どこで取得する値かコメントで示す
   - 本番の実値はEC2のinfra/.env のみに置くルール
8. 手順E：workflows/ の運用ルール
   - Export/Import手順（n8n UI操作の説明）
   - workflows/README.md に書くべき内容（必要env、Webhook path、テストcurlなど）
9. 検証（Definition of Done）
   - フォルダが揃っている
   - .envや鍵がGitに乗らない
   - 入口READMEがあり、新卒が最短導線で辿れる
10. 証跡（レポートに貼る/控えるべき証拠）
   - `tree` 相当の構造（テキストでOK）
   - `.gitignore` の主要部分
   - `git status` がクリーンであること（.envを作っても出ない確認結果）
11. リスクと運用ルール（短く）
   - .envコミット事故の影響
   - ワークフローをn8n内だけで管理すると再現不能になる
12. （重要）自分がやるべき事（この章はレポートの最後）
   - 作業チェックリスト（フォルダ作成/.gitignore/README/env.example/workflows規約）
   - 完了条件
   - 最小報告テンプレ（例：構造OK / gitignore OK / README OK / env.example OK）

# 出力スタイル
- 初心者（新卒）向けに、なぜそうするか（理由）を短く添える
- コマンドはコピペ可能に
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる
- 値はプレースホルダ（例：<REPO_ROOT>）にする

# 追加要件（重要）
- 以降のPlanで生成するファイル（compose, Caddyfile, MCP, workflows export, runbook）は必ずこの構造に配置される前提で書く
- “ローカルで編集→EC2で起動”の流れが分かるように注記を入れる
