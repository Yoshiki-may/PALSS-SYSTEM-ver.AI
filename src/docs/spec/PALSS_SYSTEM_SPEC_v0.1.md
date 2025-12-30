# PALSS SYSTEM 仕様書 v0.2（SSOT準拠 / 主要ルート A・B・E）

Last updated: 2025-12-31  
Status: Draft（Figma→実装のギャップを埋めるための“暫定の正”）

---

## 0. この仕様書の目的

この仕様書は、現在の PALSS SYSTEM を **「動くプロダクトとして、SSOT を軸に確実に構築していく」** ための共通土台です。  
Figma由来の UI 断片・命名の混在・実装の型崩れ（TypeScript error）・ストレージ/イベントの境界が曖昧な状態から、以下を実現します。

- **クライアントデータを最重要のSSOT**として守る（壊れない/消えない/追跡できる）
- **社内AI SSOT と クライアント別AI SSOT** を分離し、評価と履歴を append-only で残す
- Sales / Direction / Client の **主要ルート（A/B/E）** を“操作→更新→監査”の粒度で確定する
- 以後の AI コーディング（Codex/Agent）に「逸脱しない」ためのガードレールとして使う

---

## 1. スコープ

### 1.1 対象（今回の中心）
- ROUTE_A_SALES（Sales）: `/sales/home` 起点  
- ROUTE_B_DIRECTION（Direction）: `/direction/home` 起点  
- ROUTE_E_CLIENT（Client）: `/client/home` 起点  
- AI SSOT（Org/Client 2層）  

> Route priority: **A → B → E → D → C**（D=Exec, C=Creator/Editor は本仕様書では“予約枠”）  

### 1.2 非対象（ただし将来拡張前提）
- D（Exec/Control board 相当）と C（Creator/Editor）ルートの詳細画面仕様
- Supabase 本番DBスキーマの確定（現時点は SSOT/Usecase/イベント境界の確定を優先）

---

## 2. 非交渉ルール（SSOT/SEI Principles）

PALSS SYSTEM の最優先は SSOT です。以下は **“守れないなら実装しない”** ルールです。

1. **永続化される値（status, type 等）は immutable**（rename禁止）  
2. **永続化/分岐に使う値は“文字列直書き禁止”**（必ず UPPER_SNAKE の定数参照）  
3. **UI は Storage/Repo に直接書き込まない**（Usecase 経由のみ）  
4. **イベントは append-only**（上書き/削除禁止。修正は新イベント）  
5. **未知の値は黙って保存しない**（normalize → null + warning → 保存拒否）  

---

## 3. ロールと権限（OwnershipPolicy 概要）

### 3.1 ロール（SSOT）
- `sales`
- `direction`
- `editor`
- `creator`
- `support`
- `client`

> ※これらは SSOT の永続値（Member.role）です。

### 3.2 可視性（Visibility）
- Sales: `salesRepId` が一致するクライアントのみ閲覧/編集
- Direction: `directionRepId` が一致するクライアントのみ閲覧/編集
- Client: `linkedClientId === client.id` のみ閲覧（原則編集不可、承認など一部アクションのみ）

### 3.3 編集権限（CanEdit）
- `canEditClient`（OwnershipPolicy）が true のときのみ “イベント付き更新” が可能  
- “イベント付き更新” では **actorId が必須**

---

## 4. ドメインの正（SSOT中心のデータモデル）

この章は、UI・API・DBより先に「何が正か」を固定します。

### 4.1 最重要SSOT: Client（クライアント）
- `id: string`
- `name: string`
- `contractStatus: ClientStage`（※後述の CLIENT_STAGE）
- `salesRepId?: ActorId`（所有者）
- `directionRepId?: ActorId`
- `linkedClientUserId?: ActorId`（Clientロールのユーザーに紐付く）
- その他: 連絡先、所在地、SNS、メモ等（※未確定）

> **Client を中心に** Contract/Tasks/Approvals/AIOutputs がぶら下がる設計に統一する。

### 4.2 ClientStage（契約/進捗ステージ: SSOT）
SSOT の canonical stage（永続）:

- `lead`
- `first-appointment-scheduled`
- `ai-url-issued`
- `hearing-completed`
- `proposal-preparing`
- `proposal-meeting-scheduled`
- `proposed`
- `contracted`
- `active`
- `paused`
- `lost`
- `terminated`

Legacy（互換用/非永続）:  
- `first-appointment`, `palss-ai`, `proposal`, `contract`, `expired`, `pending`, `negotiating`

**正規化（legacy → SSOT）**は `normalizeClientStage` で行い、unknown は `stage=null` で保存禁止。

#### 4.2.1 ClientStage state machine（遷移ルール）
**Happy path は一本道**（例外なしの標準遷移）:
- `lead` → `first-appointment-scheduled` → `ai-url-issued` → `hearing-completed` → `proposal-preparing` → `proposal-meeting-scheduled` → `proposed` → `contracted` → `active`

**例外ステート**:
- `paused` / `lost` / `terminated`

**復帰ルール**:
- `paused` は **復帰可能**（`paused` → `active` のみ許可）
- `lost` / `terminated` は **原則復帰不可**（再開は「新規作成」で対応）

**例外遷移の扱い**:
- Happy path 以外の遷移は **例外イベント** として扱う
- 例外イベントは **理由必須**（`exceptionRaised`, `exceptionCleared` などのイベント名を推奨）

### 4.3 ClientEvent（監査/履歴: SSOT, append-only）
イベント種別（SSOT）例:
- `client-created`
- `stage-changed`
- `sales-owner-changed`
- `direction-owner-changed`
- `support-owner-changed`
- `ai-url-issued`
- `hearing-completed`
- `proposal-ready`

基本方針:
- UI はイベントを書かない（Usecase が append）
- 修正は“取り消し”ではなく **新イベント**で履歴を繋ぐ

### 4.4 Task（制作/運用タスク: SSOT）
- `id: string`
- `clientId: string`
- `status: TaskStatus`（SSOT）
- `title, description, dueDate, assigneeId(ActorId) ...`（未確定）

TaskStatus（SSOT）:
- `pending`
- `in-progress`
- `approval`
- `rejected`
- `completed`

### 4.5 Approval（承認: SSOT）
- `id: string`
- `clientId: string`
- `status: ApprovalStatus`（SSOT）
- `type: ContentType`（SSOT）
- `submittedAt?: ISO string`（※deadline 等の追加は SSOT登録後に）
- `reviewerId?: ActorId`（未確定）
- `notes?: string`

ApprovalStatus（SSOT）:
- `pending`
- `approved`
- `rejected`
- `revision`

ContentType（SSOT）:
- `video` / `image` / `copy`

ContentStatus（SSOT）:
- `scheduled` / `published` / `draft`

---

## 5. AI SSOT（Org/Client 二層モデル）

AI は **「社内の基準（Org）」** と **「クライアント別の成果物台帳（Client）」** を分離する。

### 5.1 Org layer（社内AI SSOT: ポリシー/テンプレ/評価基準）
- 目的: “AIの使い方・出力制約・評価基準”を全社で統一する
- 現状: まだ Storage Key に永続化されていない（将来永続化するなら SSOT_REGISTRY への登録必須）

Canonical fields（概念）:
- `orgPolicy`（scope/risk/output constraints）
- `promptTemplates`（AI_OUTPUT_TYPE別テンプレ）
- `evaluationRubric`（EVALUATION_DECISION / EVALUATION_REASON_TAG を使用）

### 5.2 Client layer（クライアント別AI SSOT: append-only 台帳）
**保存単位は「AI output record」**。削除/上書きしない。

Storage Contract:
- key prefix: `palss_ai_outputs`
- key builder: `buildAIOutputsKey(clientId)`
- legacy fallback: `buildLegacyAIOutputsKey(clientId)`（read-only）

Canonical output record（永続）:
- `id: string`
- `clientId: string`
- `clientName: string`
- `type: AI_OUTPUT_TYPE`
- `subtype?: AI_OUTPUT_SUBTYPE`
- `generatedAt: ISO string`
- `sections: [{ id, title, content }]`
- `color?: UI-only`

評価（Evaluation）:
- `decision: EVALUATION_DECISION`
- `reasonTags: EVALUATION_REASON_TAG[]`
- `reviewerId: ActorId`
- `notes?: string`
- `evaluatedAt: ISO string`

Write Rules:
- UI は直接 Storage に書かない
- `saveAIOutputUsecase.execute` など Usecase 経由
- イベント付きなら actorId 必須
- 保存失敗時は **UI state を壊さない**

### 5.3 AI input ledger（クライアント回答の append-only 台帳）
クライアントの AI 回答は **再回答を許可**し、**append-only** で履歴を残す。

**Append-only record schema（SSOT）**:
- `id: string`
- `clientId: string`
- `questionnaireId: string`
- `schemaVersion: string`
- `answersRaw: unknown`（入力の生データ）
- `answersNormalized: object`（正規化済み）
- `submittedAt: ISO string`
- `submittedBy: ActorId | "client" | "system"`
- `source: "client" | "staff" | "import"`

**運用ルール**:
- 再回答は **新レコード追加**（上書き禁止）
- UI は **最新 snapshot**（client AI SSOT）を読む
- AI output は **inputRecordId + promptVersion + model** と紐付けて保存
- AI output の評価は **decision / reasonTags / reviewerId / evaluatedAt** を記録

---

## 6. 主要ルート仕様（A/B/E）

ここが「あなたが今やっていること（沼）」の中心です。  
画面を増やすほど “SSOTでない値/型” が混入し、TypeScript が崩れていきます。  
なので **ルートの“責務”を先に確定**します。

---

### 6.1 ROUTE A: Sales（営業ルート）

#### 6.1.1 ゴール（Salesが達成すべきこと）
1) 新規クライアント登録  
2) 契約状況（ClientStage）を前に進める  
3) 担当者（sales/direction）を割り当てる  
4) クライアント毎に PALSS AI URL を発行  
5) AIレポートをクライアント情報に反映（要求の詳細ヒアリング）  
6) 契約時に Client アカウント招待（ID発行）  
7) Home/Boards に反映（KPI・Alerts・Pipeline）

#### 6.1.2 画面と責務（抜粋）
- HOME（SalesBoard）: 読み取り中心（KPI/ナビ）
- Clients（一覧）: 作成・詳細へ遷移・フィルタ（pipeline）
- ClientDetailPage:  
  - basic info 更新  
  - stage transition（Usecase）  
  - owner assignment（Usecase）  
- PalssAiSystem: AI URL 発行（イベント: ai-url-issued）
- AIOutputPage: AI成果物の保存（append-only）

#### 6.1.3 SSOT更新（Salesが起こす「書き込み」）
- createClientUsecase.execute（client-created）
- transitionStageUsecase.execute（stage-changed）
- setSalesOwnerUsecase.execute / setDirectionOwnerUsecase.execute（owner-changed）
- recordAiUrlIssuedUsecase.execute（ai-url-issued）
- saveAIOutputUsecase.execute（AI output append-only）

---

### 6.2 ROUTE B: Direction（ディレクションルート）

#### 6.2.1 ゴール（Directionが達成すべきこと）
- Salesから割り振られた案件を起点に、
  - タスクの発行/更新
  - 撮影スケジュール決定・反映
  - クライアント共有・承認待ちの処理
  - AI分析を参照して、運用/制作方針を具体化

#### 6.2.2 画面と責務（抜粋）
- HOME（DirectionDashboard）: 読み取り中心
- MyClients: direction担当のみにスコープ
- DirectionClientDetail:  
  - tasks/approvals/content の閲覧  
  - 方向性/AI分析の参照  
- DirectionTasks: add/update task（Usecase）
- DirectionApprovals: approve/reject/revise（Usecase）
- PALSS AI（PALSSAIHome/AIResearch）: output 保存（Usecase）

#### 6.2.3 SSOT更新（Directionが起こす「書き込み」）
- addTaskUsecase / updateTaskUsecase
- updateApprovalUsecase
- saveAIOutputUsecase.execute（クライアントスコープ）

---

### 6.3 ROUTE E: Client（クライアントルート）

#### 6.3.1 ゴール（Clientが達成すべきこと）
- PALSS AI URL が発行され、回答・結果送付ができる
- 契約後に Sales から招待が届き ID 発行
- 進捗、撮影/投稿スケジュール、成果物が見れる
- 承認依頼に回答できる
- 運用状況のレポートが見れる

#### 6.3.2 画面と責務（抜粋）
- HOME（ClientDashboard）: 状況確認・主要導線
- ClientApprovalsView: approve/reject/revise（Usecase, ApprovalStatusのみ）
- ClientReportsView: 読み取り中心
- ClientMessagesView: 送受信（Usecaseのみ、UI直書き禁止）
- ClientCalendarView / DocumentsView / SettingsView: 読み取り or UI-only

#### 6.3.3 SSOT更新（Clientが起こす「書き込み」）
- updateApprovalUsecase（承認回答のみ。stage 変更はしない）
- comments/messages の usecase（存在する場合）

---

## 7. 監査（ActorId / notes）の必須ルール

- イベントを append する操作（stage/owner 等）では **actorId 必須**
- actorId が取れない場合、UI は “実行しないガード” を置く（= 監査不可能な更新をしない）
- イベント無し更新（例: UI表示名の変更）では actorId は optional でもよいが、`notes` で追跡可能にする

---

## 8. 失敗時の設計（Failure Handling）

共通方針:
- **UI state を壊さない**
- **unknown を保存しない**
- **可視性がないデータは見せない**
- **イベント付き更新で actorId が無ければブロック**

画面別の基本:
- データ欠損 → safe empty state
- normalize が null → 保存せず警告（または操作ブロック）
- Storage failure → 部分更新しない、UIは現状維持

---

## 9. “仕様書として未確定” を明確にする（次のヒアリング対象）

ここを確定しないと、実装が沼ります。優先順で質問します。

### Q1（決定済み）: ClientStage の「遷移ルール」
- Happy path は一本道
- `paused` のみ復帰可能（`paused` → `active`）
- `lost` / `terminated` は復帰不可（再開は新規作成）
- 例外遷移は理由必須（`exceptionRaised`, `exceptionCleared` など）

### Q2: AI URL 発行 → 回答 → AI出力反映 の責務分担
- 「クライアントが回答する画面」は Client route（E）で確定？  
- その回答は SSOT としてどこに保存する？（ClientEvent？ AI input ledger？）

### Q3: 承認(Approval)の canonical fields
- deadline / submittedBy / reviewerId / submittedAt の扱いを SSOT として確定する？
- “誰がいつ承認したか” は監査対象として必須？

### Q4: タスク(Task)の canonical fields
- assigneeId は ActorId か、memberId か  
- dueDate/priority などの必須/任意

### Q5: ClientData の canonical fields（最重要）
- 連絡先・契約金額・投稿要件・ブランドガイド等  
- “必須” と “後で埋める” の境界

---

## 10. 次のアクション（おすすめ）

1) **Q1〜Q5 をこの仕様書に追記して確定**（まず 60分で“暫定決定”を入れる）  
2) 仕様書が固まったら、Codex/Agent に渡す「実装タスク分割テンプレ」を作る  
3) 以後は「仕様書に無い変更は受け付けない」運用にして沼を止める

---

# 付録A: AI実装に渡すための“作業指示テンプレ”（コピペ用）

以下を Codex/Agent に投げるときは、必ず **この仕様書の該当章番号**を引用してください。

## テンプレ
- 目的: （例: ROUTE A の createClientUsecase を SSOT準拠で実装）
- 参照仕様: 本仕様書 4.x / 6.x / 7 / 8
- 禁止事項:
  - persisted status を文字列直書き
  - UI直書きで Storage/Repo を触る
  - as any / as unknown で黙らせる
  - append-only を破る（delete/overwrite）
- 変更範囲:
  - 対象ファイル列挙
  - UI/UX 変更禁止（必要なら empty state のみ）
- 検収:
  - `npx tsc --noEmit`
  - `npm run build`
  - Gate-SSOT（存在するなら）PASS
