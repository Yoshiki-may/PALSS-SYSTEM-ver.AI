あなたはSRE兼テックリードです。PALSS System 本番環境（AWS EC2 + Docker運用）の安定稼働に向けて、Plan2「EC2初期セットアップ（Docker/Compose導入＋作業ディレクトリ固定）」を実施するための手順書兼レポートを作成してください。

# 背景
- Plan1でEIP/SG/SSMなどAWS側の土台を整える想定。
- 次のPlanで docker compose により n8n / postgres / mcp / proxy を起動するため、EC2上にDocker実行環境を整える必要がある。
- OSは Amazon Linux 2023 想定（違う場合でも確認手順を含めて対応できるようにする）。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan2_EC2_Docker_Setup_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan2の狙い：EC2を“Docker/Composeで運用できる状態”にする）
2. 事前確認（OS/ユーザー/接続方法）
   - SSH or SSMでログインできる前提
   - 確認コマンド（whoami, /etc/os-release, uname -a）
   - Amazon Linux 2023でない場合の分岐（dnf/yumなど）
3. 作業ディレクトリ設計（固定ルール）
   - /opt/palss/infra を本番infraの固定場所にする理由
   - 権限（ec2-user書き込み可）
4. 手順A：OSアップデートと基本ツール導入
   - dnf update -y
   - git/curl/unzip/jq など
   - 確認コマンド（バージョン確認）
5. 手順B：Docker導入と起動
   - dockerのインストール手順（Amazon Linux 2023想定）
   - systemctl enable --now docker
   - 動作確認（docker version）
   - 失敗時の代表原因と対処
6. 手順C：sudo無しでdockerが叩けるように設定
   - usermod -aG docker ec2-user
   - 反映（再ログイン or newgrp docker）
   - 確認（docker ps）
7. 手順D：Docker Compose（plugin）導入
   - docker-compose-plugin 導入
   - 確認（docker compose version）
   - “docker-compose”コマンドしかない場合の注意も注記
8. 手順E：作業ディレクトリ作成と権限
   - mkdir -p /opt/palss/infra
   - chown -R ec2-user:ec2-user /opt/palss
   - pwd/lsで確認
9. 推奨：タイムゾーン（JST）とディスク確認
   - timedatectl set-timezone Asia/Tokyo
   - df -h で容量確認
   - docker system df の見方（今は実行不要だが運用で役立つ）
10. 検証（Definition of Done）
   - docker compose version が出る
   - docker ps がsudo無しで通る
   - /opt/palss/infra に書き込みできる
11. 証跡（レポートに貼る/控えるべき証拠）
   - /etc/os-release の出力
   - docker version / docker compose version の出力
   - /opt/palss の ls -la
12. リスクと運用ルール（短く）
   - docker権限が無いと運用が詰まる
   - ディスク枯渇が起きやすい（ログ/volume増大）ので監視ポイントを明記
13. （重要）自分がやるべき事（この章はレポートの最後）
   - EC2上で実行するコマンドをチェックボックス形式で列挙
   - それぞれの完了条件（期待する出力例）を併記
   - 最小報告テンプレ（例：OS=xxx / docker=OK / compose=OK / dir=OK）を最後に付ける

# 出力スタイル
- 新卒でも迷わないように、コマンドは“コピペ可能”にし、前後の確認コマンドもセットで書く
- 値はプレースホルダ（例：<EIP>, <KEY_PATH>）にする
- 文章は日本語
- 重要注意は ⚠️ を使って目立たせる

# 追加要件（重要）
- Plan2はコード変更ではなく「EC2の環境整備」であることを明記
- 後続Plan4（docker-compose起動）につながる前提条件として、/opt/palss/infra の固定を強調
- SSMで入った場合とSSHで入った場合の“ユーザー/権限差”が出る可能性があるので注意事項として書く
