# Reports-plan3_0102

SSOT
- Repo root: C:/Users/brain/Documents/PALSS-SYSTEM2
- Branch: chore/backup
- HEAD: 24062e0 docs(plan3): add readmes and runbooks for repo structure

1. 目的（Plan3の狙い）
- どこに何があるかをフォルダ構造で一発で分かる
- .env / 鍵 / データが絶対にGitに入らない
- 新卒が README から「この順で触れば動く」を辿れる
- n8nワークフローを Export → Git管理できる形にする

2. 前提（Plan1/2との接続）
- Plan1（AWS土台：EIP/SG/SSM）は完了済みで、Plan3は「資材の整理とGit管理ルールの確定」。
- Plan2で /opt/palss に docker-compose / caddy / n8n / mcp が動く状態を作った（背景）。

3. 実施内容（時系列・実作業ログ）
3-1. フォルダ構造の確定（理由：迷子と漏洩を防ぐ）
証跡（tree）：
```powershell
# 実行場所: リポジトリルート
 tree opt\palss /f
```
出力:
```text
フォルダー パスの一覧:  ボリューム Windows
ボリューム シリアル番号は BCC1-24E4 です
C:\USERS\BRAIN\DOCUMENTS\PALSS-SYSTEM2\OPT\PALSS
│  .gitattributes
│  README.md
│  
├─docs
│      Onboarding_Runbook.md
│      Ops_Runbook.md
│      
├─infra
│      .env.example
│      Caddyfile
│      deploy.md
│      docker-compose.yml
│      README.md
│      
├─mcp
│      app.py
│      Dockerfile
│      requirements.txt
│      
└─workflows
        README.md
```

3-2. 既存ファイルを infra/ に寄せた（理由：実運用ファイルの集中管理）
- Caddyfile / docker-compose.yml / deploy.md / .env.example / README.md を infra/ 配下に整理。

3-3. PowerShellでの移動/リネーム実施（理由：Windows環境での一貫操作）
- Move-Item でファイル移動。
- Rename-Item の if 条件（Test-Path と -and の書き方でエラー → 修正）。
- Here-string（@" "@）で止まった/コピペ事故 → Ctrl+C と Set-Content -Value @'... '@ で安定化。

3-4. .gitignore の整備（理由：Secretsとローカル成果物の混入防止）
```text
# Node / Frontend build artifacts
node_modules/
build/
dist/
.vite/
coverage/
*.log

# Secrets / keys (do not commit)
.env
.env.*
!**/.env.example
*.pem
*.key

# Python
__pycache__/
*.pyc
.venv/

# Docker volumes / local persistent data (do not commit)
data/
pgdata/
n8n_data/
volumes/

# OS / Editor
.DS_Store
Thumbs.db
.vscode/
.idea/

# Track only opt/palss (ignore other stuff under opt/)
opt/*
!opt/palss/
!opt/palss/**

# re-ignore secrets even under opt/palss (because !opt/palss/** un-ignores everything)
opt/palss/**/.env
opt/palss/**/.env.*
!opt/palss/**/.env.example
opt/palss/**/*.pem
opt/palss/**/*.key

# re-ignore volumes/data under opt/palss
opt/palss/**/data/
opt/palss/**/pgdata/
opt/palss/**/n8n_data/
opt/palss/**/volumes/
opt/palss/**/*.log
```
補足：opt/* を全無視した上で opt/palss/** を例外追跡し、さらに opt/palss 配下の secrets/data を再度 ignore する方針。

3-5. git check-ignore の証跡（理由：.env の追跡/除外の確認）
```powershell
# 実行場所: リポジトリルート
 git check-ignore -v opt\palss\infra\.env opt\palss\infra\.env.example
```
出力:
```text
.gitignore:39:opt/palss/**/.env	"opt\palss\infra\.env"
```
補足：.env は ignore ルールにマッチして無視される。`.env.example` は出力が空（ignoreされない）ため追跡対象。

3-6. Git 操作の実施（理由：Plan3成果をコミットして履歴化）
```powershell
# 実行場所: リポジトリルート
 git status -sb
 git log --oneline --decorate -n 30
```
出力（抜粋）:
```text
## chore/backup...origin/chore/backup
```
```text
24062e0 (HEAD -> chore/backup, origin/chore/backup) docs(plan3): add readmes and runbooks for repo structure
 eaf3406 chore(plan3): add infra/mcp/workflows/docs structure under opt/palss
```
- ブランチ：chore/backup
- CRLF警告（LF will be replaced by CRLF）が出た事実あり。今後の対応候補として .gitattributes によるLF固定を検討。
- GitHub上のPRで .gitignore コンフリクトが発生（"This branch has conflicts that must be resolved (.gitignore)"）。
  - 解決方針：.gitignore を最終版に統一してマージ。

3-7. docker-compose の参照パス確認（理由：mcp build パスのズレ防止）
```powershell
# 実行場所: リポジトリルート
 type opt\palss\infra\docker-compose.yml
```
確認結果（抜粋）:
```text
  mcp:
    build: ../mcp
```

4. つまずきポイントと対処（必須）
- PowerShellの -and 事故（Test-Path の引数扱いになった）
- Here-string でプロンプトが >> になって止まった
- 「コードをコピーする」など余計な文字を貼ってエラー（CommandNotFound）
- Gitルートが opt/palss ではなく上位（PALSS-SYSTEM2）だったため、.gitignore の opt/ ルール設計が必要になった
- LF/CRLF 警告（Windows→Linux運用時の差分問題）

5. 成果物（Plan3で出来上がったもの）
- フォルダ構造の確定（tree 証跡あり）
- 主要ファイルの配置（infra/, mcp/ 等）
- README類（ルート/infra/workflows）と docs（Onboarding/Ops）
- .gitignore の最終方針（opt/palss の追跡例外）
- コミット一覧（Plan3該当コミット）
  - eaf3406 chore(plan3): add infra/mcp/workflows/docs structure under opt/palss
  - 24062e0 docs(plan3): add readmes and runbooks for repo structure

6. Doneチェック（Plan3の定義に沿って○×）
- infra/mcp/workflows/docs が存在し目的が明記されている：○
- .env や .pem が Git に入らない（check-ignoreで証跡）：○（3-5 の証跡で技術的にブロック済み）
- READMEから新人が辿れる（Quick Start）：○
- workflows/ に Export を置く運用が確定（READMEでルール化）：○

7. 次のアクション（Plan4への引き継ぎ）
- n8nワークフローを作成 → Export → workflows/ に追加
- EC2側 /opt/palss/infra で compose up/疎通確認
- Caddy/HTTP/HTTPS運用方針と n8n の WEBHOOK_URL 整合を確認
Plan3はこれで完了。次はPlan4（Webhook→n8n→MCP疎通＆Export）へ。

社内共有用：最小テンプレ
Repo=PALSS-SYSTEM2 / Branch=chore/backup / Plan3=OK
Structure=infra,mcp,workflows,docs / Gitignore=opt/palss例外あり / README=OK
Commit=eaf3406,24062e0 / Next=Plan4(Compose起動+Webhook疎通)
