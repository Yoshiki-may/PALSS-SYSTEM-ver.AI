Plan1：AWS土台固定（EIP / SG / SSM）レポート

1. 目的（Plan1の狙い）
EIP/SG/SSMで「再起動しても入れる・安全」を作る。Plan1はコード変更ではなく、後続Plan（docker compose）に進むための前提条件を固める作業である。

2. 事前に控える情報（チェック項目）
- Instance Name：Palss-server
- Instance ID：i-059c8de93b970739d
- Region：ap-northeast-1 (Tokyo)
- VPC / Subnet：vpc-09d92a3fbd196dfa6 / subnet-0419b15b419d0723a
- Security Group ID：sg-0ff6b2c0c6c87e614（palss-ec2-sg）
- Key Pair名：palss-ec
- 現在のPublic IPv4（参考）：35.78.200.117

3. 手順A：Elastic IP（EIP）割当とAssociate
3-1. AWSコンソール手順
AWSコンソール → EC2 → 左メニュー「Elastic IPs」 →「Allocate Elastic IP address」→ Allocate

3-2. EC2へ関連付け
作成したEIPを選択 → Actions → Associate Elastic IP address
Resource type：Instance
Instance：対象EC2を選択
Private IP：自動表示のものを選ぶ

3-3. 確認ポイント
- EC2詳細の「Public IPv4 address」がEIPに変わっている
- 以後の接続先はEIPのみ（古いIPは使わない）

3-4. よくある落とし穴
- 既にEIPが付いている：どちらを使うか整理し、不要なEIPはReleaseしないと課金が増える
- Instance指定でうまくいかない：Network InterfaceにAssociateが必要な場合がある（稀）

4. 手順B：Security Group（SG）最小化
4-1. 推奨Inboundルール
- 22：<MY_IP>/32（自分IPのみ）
- 443：0.0.0.0/0（外部公開は基本443のみ）
- 80：0.0.0.0/0（証明書取得やリダイレクト用途で一時的に必要になる場合あり）
- 5678 / 8000：外部公開しない

4-2. やってはいけない例
- 22を0.0.0.0/0で開ける

4-3. 確認ポイント
- 現状ルールと理想ルールの差分を確認し、不要なポートは削除済み

5. 手順C：SSM Session Manager有効化
5-1. IAM Role作成
AWSコンソール → IAM → Roles → Create role
Trusted entity：AWS service
Use case：EC2
Permissions：AmazonSSMManagedInstanceCore
Role name：<EC2_SSM_ROLE>

5-2. EC2へロール付与
EC2 → Instances → 対象インスタンス → Actions → Security → Modify IAM role
Roleに <EC2_SSM_ROLE> を付与

5-3. SSM Agent確認（Amazon Linux想定）
sudo systemctl status amazon-ssm-agent
動いていなければ：
sudo systemctl enable --now amazon-ssm-agent

5-4. Session Managerで接続確認
AWSコンソール → Systems Manager → Session Manager → Start session
対象インスタンスが表示され、接続できればOK

表示されない場合のチェック
- IAMロール未付与
- SSM Agent停止
- outboundが詰まっている（NATなし等）

6. 検証（Definition of Done）
- EIPが紐付いている：YES
- SGが最小化されている（不要ポートなし）：YES
- SSMで接続できる（SSHが死んでも復旧可能）：YES

7. 証跡（貼る/控えるべき証拠）
- EIPアドレス：3.114.125.86
- Allocation ID：eipalloc-058ef5c0e664c0e77
- Association ID：eipassoc-040f006733d65e828
- SG Inboundルールのスクショ（22は<MY_IP>/32、80/443のみ公開、5678/8000外部公開なし）
- IAM Role名：palss-ssm-role（AmazonSSMManagedInstanceCore）
- Session Managerで接続できた画面のスクショ保存

8. リスクと運用ルール
- EIP未設定だと再起動で詰む
- SGの22は「自分IPのみ」を徹底（IP変動時は更新手順も残す）
- SSMは保険（SSH詰み時の復旧導線）

9. 自分がやるべき事（この章はレポートの最後）
- [x] 事前情報を記録（完了条件達成：Instance ID / Region / SG ID / KeyPair / 現IP / VPC/Subnet を控えた）
- [x] EIPを割り当ててEC2にAssociate（完了条件達成：EC2のPublic IPv4がEIPと一致）
- [x] SGのInboundを最小化（完了条件達成：22は<MY_IP>/32、80/443のみ公開、5678/8000なし）
- [x] SSM Session Managerを有効化（完了条件達成：Managed instancesに表示され接続できる）
- [x] 証跡を保存（完了条件達成：EIP/Allocation/Association ID、SGルール/IAM Role/SSM画面の記録を残した）
- [x] SSH接続先をEIPに統一（完了条件達成：EIPでログイン成功）

最小報告テンプレ
EIP=3.114.125.86 / SG=sg-0ff6b2c0c6c87e614 / SSM接続可否=<YES/NO>

差分要約（何を追記/変更したか）
- 事前に控える情報を実施結果の値で更新
- DoDをすべてYESに更新
- 証跡にEIP/Allocation/Association IDとスクショ保存内容を追記
- 自分がやるべき事を✅で完了に更新し、完了条件達成を明記

