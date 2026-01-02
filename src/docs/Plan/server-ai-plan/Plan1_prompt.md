あなたはSRE兼テックリードです。PALSS System 本番環境（AWS EC2 + Docker運用）の安定稼働に向けて、Plan1「AWS土台固定（EIP / SG / SSM）」を実施するための手順書兼レポートを作成してください。

# 背景
- 以前EC2再起動後にSSHで入れなくなったことがある。
- 本番運用の最小要件として、(1)IP固定、(2)入口最小化、(3)SSHが死んでも入れる保険（SSM）を整備したい。
- OSはAmazon Linux想定。アプリ層は後続Planでdocker composeで構築する。

# あなた（Codex）のタスク
次の成果物を、指定フォーマットで1つのMarkdownレポートとして出力してください：
- 成果物: docs/reports/Plan1_AWS_Foundation_Report.md

# レポートに必ず含める章（順番固定）
1. 目的（Plan1の狙い：EIP/SG/SSMで“再起動しても入れる・安全”を作る）
2. 事前に控える情報（Instance ID / Name / Region / SG ID / KeyPair / 現IP / VPC/Subnet 等のチェック項目）
3. 手順A：Elastic IP（EIP）割当とAssociate
   - AWSコンソール手順（画面名・クリック順）
   - 確認ポイント（Public IPv4がEIPに変わる、以後EIPを唯一の接続先にする）
   - よくある落とし穴と対処
4. 手順B：Security Group（SG）最小化
   - 推奨Inboundルール（22=自分IP/32、80/443=必要に応じて、5678/8000は外部公開しない）
   - “やってはいけない例”（22を0.0.0.0/0で開ける等）
   - 確認ポイント（現状ルール→理想ルールの差分）
5. 手順C：SSM Session Manager有効化
   - IAM Role作成（AmazonSSMManagedInstanceCore）
   - EC2へのロール付与
   - SSM Agent確認（Amazon Linuxなら基本入っているが、status/enable手順を記載）
   - Session ManagerでStart sessionできるか確認
   - 表示されない場合のチェック（IAM/Agent/outbound等）
6. 検証（Definition of Done）
   - EIPが紐付いている
   - SGが最小化されている（不要ポートなし）
   - SSMで接続できる（SSHが死んでも復旧可能）
7. 証跡（レポートに貼る/控えるべき証拠）
   - EIPアドレス、EIP Allocation ID / Association ID（わかる範囲）
   - SG Inboundルールのスクショ or ルール一覧
   - IAM Role名
   - SSM Managed instancesに出ていることのスクショ（可能なら）
8. リスクと運用ルール（短く）
   - EIP未設定だと再起動で詰む
   - SGの22は“自分IPのみ”を徹底（IP変動時の更新手順も書く）
   - SSMが保険（SSH詰み時の復旧導線）
9. （重要）自分がやるべき事（この章はレポートの最後）
   - AWSコンソールで実施する具体作業をチェックボックス形式で列挙
   - 各作業の“完了条件”と“控えるべき情報（証跡）”を併記
   - ここは「人が実施する必要がある作業」だけを書く（Codexが代行できないことを明確化）

# 出力スタイル
- 初心者（新卒）でも迷わないように、AWSコンソールの導線は「メニュー名 → 画面名 → ボタン名」を具体的に書く
- ただし値（Instance ID/EIP等）はプレースホルダ（例：<INSTANCE_ID>）にし、入力欄を用意する
- 文章は日本語
- 重要な注意は ⚠️ を使って目立たせる

# 追加要件（重要）
- 「このPlan1はコード変更ではない」ことを明記しつつ、後続Plan（docker compose）に繋がるための前提条件として位置付ける
- “外部公開は基本443のみ”の方針に寄せる（ただし証明書取得等で80が必要になる可能性も注記）
- 最後の「自分がやるべき事」には、完了後に次Planへ進むために必要な最小報告テンプレ（例：EIP=xxx / SG=xxx / SSM接続可否=YES/NO）も入れる
