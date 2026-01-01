# Dashboard Field Map（UI ⇄ Internal ⇄ SSOT）
最終更新: 2025-12-31

目的：社内エンジニアが「どのダッシュボードのどこに、どのデータが、何という名前であるか」を即共有できる状態にする。

> 本プロジェクトはSPA構成のため、**Routeより `currentView`（表示キー）**を正とする。

---

## 0. ルール
- UIラベルとDB列名を混ぜない。必ずマッピング表で対応付ける
- 画面ごとに View key / File path / Component を書く
- 更新者（Sales/Direction/Support）と、監査イベント（client_events.type）を必ず書く

---

## 1. Screen Inventory（棚卸し）
| Role | Screen name | View key (currentView) | File path | Main component | Notes |
|---|---|---|---|---|---|
| Sales | My Clients | my-clients | src/components/direction-board/MyClients.tsx | MyClients | 担当クライアント一覧 |
| Sales | Clients（All/Team） | clients-all | src/components/Clients.tsx | Clients | 会社全体ビュー |
| Sales | Client Detail | client-detail | src/components/ClientDetailPage.tsx | ClientDetailPage | ステージ更新・詳細 |
| Sales | Assigned Detail | sales-client-detail | src/components/direction-board/DirectionClientDetail.tsx | DirectionClientDetail | 任命済み詳細 |
| Direction | Assigned Clients | my-clients | src/components/direction-board/MyClients.tsx | MyClients | 任命済みのみ |
| Direction | Client Detail | direction-client-detail | src/components/direction-board/DirectionClientDetail.tsx | DirectionClientDetail | stage変更 |
| Support | Client Intelligence | control-clients | src/components/control-board/ClientIntelligence.tsx | ClientIntelligence | 全件俯瞰 |

---

## 2. Field Map（画面ごと）

### 2.1 My Clients（Sales/Direction）
View key: `my-clients`  
File: `src/components/direction-board/MyClients.tsx`  
Component: `MyClients`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Card | クライアント名 | client.name | Display | clients.name | text | - | - | |
| Card | 業種 | client.industry | Display | clients.industry | text | Sales/Support | - | |
| Card | 担当ステータス | client.status | Display | (UI-only) | client_health_status | - | - | source: `src/utils/clientData.ts`（tasks/KPI由来） |
| Card | 契約開始 | client.contractStart | Display | (contracts) | date | - | - | source: `src/utils/contractData.ts` |
| Card | フォロワー/エンゲージ | client.followers / client.engagement | Display | (analytics) | number | - | - | source: `src/utils/clientData.ts`（localStorage） |
| Card | Direction担当 | client.directionRepId | Display | clients.direction_rep_id | uuid | Sales | direction-owner-changed | nullなら未任命 |

### 2.2 Clients（All/Team）
View key: `clients-all`  
File: `src/components/Clients.tsx`  
Component: `Clients`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| List | クライアント名 | client.name | Display | clients.name | text | - | - | |
| List | 契約ステータス | client.contractStatus | Display | clients.stage | client_stage | Direction/Support | stage-changed | UIはDisplayStatusに変換 |
| List | 業種 | client.industry | Display | clients.industry | text | Sales/Support | - | |
| List | 担当者 | client.contactPerson | Display | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |
| List | メール | client.contactEmail | Display | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |
| List | 電話 | client.contactPhone | Display | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |

### 2.3 Client Detail（Sales）
View key: `client-detail`  
File: `src/components/ClientDetailPage.tsx`  
Component: `ClientDetailPage`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Header | クライアント名 | clientData.name | Display | clients.name | text | - | - | |
| Pipeline | ステージ | pipelineStage | Input | clients.stage | client_stage | Direction/Support | stage-changed | transitionStage経由 |
| Basic Info | 担当者 | contactPerson | Input | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |
| Basic Info | メール | contactEmail | Input | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |
| Basic Info | 電話 | contactPhone | Input | (UI-only/localStorage) | text | Sales/Support | - | source: `src/utils/clientData.ts` |
| Assignment | Sales担当 | salesRepId | Input | clients.sales_rep_id | uuid | Support | sales-owner-changed | |
| Assignment | Direction担当 | directionRepId | Input | clients.direction_rep_id | uuid | Sales | direction-owner-changed | |

### 2.4 Direction Client Detail（Sales/Direction）
View key: `direction-client-detail` / `sales-client-detail`  
File: `src/components/direction-board/DirectionClientDetail.tsx`  
Component: `DirectionClientDetail`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Header | クライアント名 | clientData.name | Display | clients.name | text | - | - | |
| Tab | 進捗管理 | (stage in KPIs) | Display | clients.stage | client_stage | Direction | stage-changed | |
| AI | AI URL | generatedUrl | Display | clients.ai_url | text | Sales/Support | ai-url-issued | source: `src/components/direction-board/DirectionClientDetail.tsx` |

### 2.5 Support Client Intelligence
View key: `control-clients`  
File: `src/components/control-board/ClientIntelligence.tsx`  
Component: `ClientIntelligence`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Stats | 総クライアント | clientStats.total | Display | clients | number | - | - | UIスタブ（source: `src/components/control-board/ClientIntelligence.tsx`） |
| List | クライアント名 | client.name | Display | clients.name | text | - | - | UIスタブ |
| List | ステータス | client.status | Display | clients.stage | client_stage | Direction/Support | stage-changed | UIスタブ |
| List | LTV/月額/NPS | client.ltv 等 | Display | (contracts/metrics) | number | - | - | UIスタブ（source: `src/components/control-board/ClientIntelligence.tsx`） |

---

## 3. 取得箇所（実装の入口）
| Screen | Data source (code) | Notes |
|---|---|---|
| My Clients | `src/utils/clientData.ts` → `getAllClients()` | LocalStorage + mock DB |
| Clients | `src/utils/clientData.ts` → `getAllClients()` / `addClient()` | DisplayStatusに変換 |
| Client Detail | `src/utils/clientData.ts` → `getClientById()` / `useClientUsecases().transitionStage()` | stage更新はUsecase経由 |
| Direction Detail | `src/utils/clientData.ts` → `getClientById()` | 契約/コメントは別ユーティリティ |
| Client Intelligence | `src/components/control-board/ClientIntelligence.tsx` | UIスタブ |

---

## 3.1 SSOT外の参照元（AI向け補足）
- contracts: `src/utils/contractData.ts`
- KPI/analytics: `src/utils/clientData.ts`（localStorage）
- UI-only status: `src/utils/clientData.ts`（tasks/KPI由来）

---

## 4. コード検索の観点（rg例）
```bash
rg -n "my-clients|clients-all|client-detail|sales-client-detail|direction-client-detail|control-clients" src/App.tsx
rg -n "direction_rep_id|directionRepId|sales_rep_id|salesRepId" src
rg -n "stage|contractStatus|client_stage" src
rg -n "client_events|stage-changed|direction-owner-changed" src
rg -n "クライアント|ステージ|担当|任命" src/components
```
