# ALERTS_AND_NOTIFICATIONS — Event-driven Operations (v1.0)
Last updated: 2025-12-27
Goal: alerts on key actions (client created, owner change, approvals, overdue)

## SSOT/SEI Compliance (MUST)
- Trigger sources should be ClientEvent (append-only) where possible.
- Notification types (if persisted) must be kebab-case constants (SSOT).
- Writes must go through Usecases; UI must not write directly to NOTIFICATIONS storage.
- References:
  - docs/ssot/SSOT_REGISTRY.md (ClientEventType)
  - docs/ssot/ownership/OWNERSHIP_MODEL.md (who should receive alerts)
  - docs/architecture/CODING_STANDARDS.md

---

## 1. Concepts
### 1.1 Alert vs Notification
- Alert: a computed condition (e.g., “overdue tasks > 0”)
- Notification: a persisted message/event for the user to read

We can support:
- derived alerts (computed in QueryService each load)
- persisted notifications (stored and unread tracking)

MVP recommendation:
- Use derived alerts first (low risk)
- Add persisted notifications later if needed

---

## 2. Triggers (MVP)
### T-001 client-created
- Trigger: ClientEventType.CLIENT_CREATED
- Recipients:
  - salesRepId (if assigned)
  - directionRepId (if assigned)
  - supportRepId (if assigned)
- Message:
  - “New client created: <clientName>”
- Notes:
  - If owners not assigned yet, notify the creator (actorId) or admin (policy-based)

### T-010 owner-changed
- Trigger: SALES_OWNER_CHANGED / DIRECTION_OWNER_CHANGED
- Recipient:
  - new owner
- Message:
  - “You have been assigned: <clientName>”

### T-020 stage-changed
- Trigger: STAGE_CHANGED
- Recipient:
  - sales + direction + support (assigned)
- Message:
  - “Stage changed: <prev> → <next>”

### T-030 approval pending / revision / rejected
- Trigger sources:
  - Approval status changes (if events exist) OR derived from approvals data
- Recipients:
  - direction + client

### T-040 overdue tasks
- Derived alert:
  - tasks overdue in VisibleClients
- Recipients:
  - direction + support (and optionally sales)

---

## 3. Delivery Model (MVP)
### 3.1 Derived Alerts (recommended first)
- Computed in DashboardQueryService:
  - { severity, title, body, link }
- No persistence needed.
- Zero migration risk.

### 3.2 Persisted Notifications (later)
If we need unread badges and history:
- Define NotificationType constants (kebab-case)
- Define Notification storage schema and Usecases:
  - createNotification()
  - markAsRead()
  - listNotifications()

Storage key:
- STORAGE_KEYS.NOTIFICATIONS (already exists)

Important:
- If notification.type is persisted, it becomes SSOT contract → must live in SSOT_REGISTRY.

---

## 4. Rate limiting & Dedup
MVP:
- Dedup by (type, clientId, day) or (eventId)
- Overdue alerts: daily digest preferred

---

## 5. Permission / Leakage prevention
- Client role must never receive internal-only alerts (e.g., sales assignments).
- All notification generation must check OwnershipPolicy.

---

## 6. Implementation checkpoints
- `ALERTS_MVP_DERIVED` (Mode A compatible)
- `NOTIFICATIONS_PERSISTED_V1` (requires SSOT additions if types persisted)

---

## 7. CP4_ALERTS — MVP Derived Alerts 仕様（2025-12-27）

### 7.1 方針

- **Derived Alerts のみ実装**（保存しない、QueryService で毎回生成）
- **新SSOT値追加なし**（AlertSeverity/AlertType は Application 層の型のみ）
- **UI/UX不変**（既存のalerts表示枠があればデータ供給のみ変更、なければUIは触らない）
- **可視範囲厳守**（OwnershipPolicy使用）

### 7.2 MVP Alert種別（Derived）

#### A-001: New Client Created
- **Trigger source**: 
  - ClientEvent（CLIENT_CREATED）が存在する場合：イベントから生成
  - ClientEvent が無い場合：clients.createdAt/firstSeen から暫定生成（直近24時間以内等）
- **Recipients**: owner(s)が存在するクライアントのみ（salesRepId/directionRepId/supportRepId）
- **Severity**: info
- **Title**: "新規クライアント作成"
- **Body**: "{clientName} が作成されました"
- **Link**: `/clients/{clientId}` 等
- **可視範囲**: OwnershipPolicy.getVisibleClients() でフィルタ済みクライアントのみ

#### A-010: Pending Approvals
- **Trigger source**: 
  - approvals where status === APPROVAL_STATUS.PENDING
  - 可視範囲内のクライアントのみ
- **Recipients**: Direction（承認者）/ Client（申請者）
- **Severity**: warning
- **Title**: "承認待ち"
- **Body**: "{count}件の承認待ちがあります"
- **Link**: `/direction/approvals` 等
- **可視範囲**: OwnershipPolicy.getVisibleClients() でフィルタ済み

#### A-020: Waiting Response
- **Trigger source**: 
  - clients where lastComment.isFromClient === true
  - 可視範囲内のクライアントのみ
- **Recipients**: Support（担当者）/ Direction（統括）
- **Severity**: warning
- **Title**: "返信待ち"
- **Body**: "{count}件のクライアントが返信待ちです"
- **Link**: `/support` 等
- **可視範囲**: OwnershipPolicy.getVisibleClients() でフィルタ済み

### 7.3 実装箇所

- **型定義**: `src/core/application/query/DashboardQueryService.ts` 内に AlertItem interface追加
- **Alert生成関数**: `buildDerivedAlerts()` を DashboardQueryService 内または helper に実装
- **Query output拡張**: `DashboardQueryOutput` に `alerts: AlertItem[]` 追加
- **各role Query**: Sales/Direction/Support/Client の Query 実行時に alerts を含めて返す

### 7.4 型定義（Application層のみ、SSOT追加なし）

```typescript
// Application層の型（永続化しないのでSSOT追加不要）
type AlertSeverity = 'info' | 'warning' | 'critical';

interface AlertItem {
  id: string;              // 一意ID（dedup用、例: `A-010-${clientId}`）
  severity: AlertSeverity; // 重要度
  title: string;           // タイトル
  body?: string;           // 詳細メッセージ
  link?: string;           // 遷移先URL
  createdAt?: string;      // 生成日時（オプション）
}
```

### 7.5 除外条件（MVP）

- **Overdue Tasks**: 期限フィールド（dueAt/deadline）が未定義のため、Step B提案に回す
- **New Client Created（暫定実装）**: ClientEventが無い場合、誤検知を避けるため Step B提案に回す（createdAtベース実装は提案のみ）

### 7.6 検証

- Gate-SSOT: PASS（新SSOT値追加なし、既存定数参照のみ）
- Gate-Write: PASS（書き込みなし、Query実装のみ）
- Gate-Query: PASS（UI集計なし、QueryService生成のみ）
- Gate-Build: PENDING（tsc/build成功見込み）

### 7.7 制約

- **保存しない**: AlertItem は毎回生成（既読管理なし）
- **既存UI利用**: 既存のalerts表示枠があればデータ供給のみ変更、なければUIは触らない
- **可視範囲厳守**: OwnershipPolicy.getVisibleClients() でフィルタ済みデータのみ使用

### 7.8 Alert ID方針（Deduplication Key）

Alert.id は **重複排除（dedup）** と **安定性** のためのキーです。

#### ID形式

```
{alertType}:{role}:{scopeKey}
```

- **alertType**: Alert種別（A-001 / A-010 / A-020 等）
- **role**: 受信者のRole（sales / direction / support / client 等）
- **scopeKey**: スコープ識別子（optional）
  - `summary`: 集約Alert（例: "承認待ち10件"）
  - `{clientId}`: クライアント別Alert（例: "クライアントXXXが返信待ち"）
  - `{targetId}`: その他のターゲット別Alert

#### 実装例

```typescript
// 集約Alert（roleごとに1件）
id: `A-010:direction:summary`  // Direction向け承認待ち集約
id: `A-020:support:summary`    // Support向け返信待ち集約

// クライアント別Alert（将来拡張）
id: `A-001:sales:client-123`   // Sales向け新規クライアント123の通知
id: `A-020:support:client-456` // Support向けクライアント456の返信待ち
```

#### MVP実装（現状）

MVP実装では簡易フォーマット `A-xxx-${role}` を使用していますが、将来の拡張（クライアント別リンク等）に備えて、上記の `:` 区切りフォーマットへの移行を推奨します。

**現状のID例**:
- `A-010-direction` → Direction向け承認待ち（集約）
- `A-020-support` → Support向け返信待ち（集約）

**将来推奨ID例**（Step B以降）:
- `A-010:direction:summary` → Direction向け承認待ち（集約）
- `A-020:support:summary` → Support向け返信待ち（集約）
- `A-001:sales:client-123` → Sales向け新規クライアント123の通知

#### ID方針のメリット

1. **重複排除**: 同じalertが複数回生成されても、idで集約される
2. **安定性**: 同じ条件なら同じidが生成される（UI側のflicker防止）
3. **拡張性**: scopeKeyを追加することで、クライアント別/ターゲット別のalertに対応可能
4. **可読性**: id文字列から alert種別/role/スコープが一目で分かる

#### 実装ガイドライン

- **集約Alert**: `{alertType}:{role}:summary` を使用（roleごとに1件）
- **個別Alert**: `{alertType}:{role}:{targetId}` を使用（ターゲットごとに1件）
- **区切り文字**: `:` を使用（kebab-caseと混同しないため）
- **小文字推奨**: id は小文字推奨（`A-010` は大文字OK、role/scopeKeyは小文字）

### 7.9 AlertItem.link 遷移規約（Route整合性）

**方針**: AlertItem.link は「既存ルーティングの正本（OWNERSHIP_MODELのhome route）に従う」。linkの追加・変更はdocs更新→実装の順

#### Link生成ルール

- **既存route参照**: link生成時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` の「home route」または「route map」を参照
- **docs更新優先**: route変更時は `docs/ssot/ownership/OWNERSHIP_MODEL.md` を先に更新してから alert.link を修正
- **破壊的変更防止**: routeがリネーム/削除される場合、既存alertsのlink切れを防ぐため、移行期はリダイレクト等を検討

#### 実装例（MVP）

```typescript
// A-010: 承認待ちリスト（Direction向け）
link: '/direction/approvals'  // OWNERSHIP_MODEL.md の Direction home route

// A-020: 返信待ちクライアント（Support向け）
link: '/support'  // OWNERSHIP_MODEL.md の Support home route
```

#### 検証

- **link追加時**: `docs/ssot/ownership/OWNERSHIP_MODEL.md` の該当routeが存在することを確認
- **route変更時**: 影響を受ける alerts の link を同時修正（grep `link:` で検索）