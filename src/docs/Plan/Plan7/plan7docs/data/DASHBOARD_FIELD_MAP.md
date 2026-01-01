# Dashboard Field Map（UI ⇄ Internal ⇄ SSOT）
目的：社内エンジニアが「どのダッシュボードのどこに、どのデータが、何という名前であるか」を即共有できる状態にする。

> このファイルは **コード検索の結果**を埋めていく前提のテンプレです。

---

## 0. ルール
- UIラベルとDB列名を混ぜない。必ずマッピング表で対応付ける
- 画面ごとに Route / File path / Component を書く
- 更新者（Sales/Direction/Support）と、監査イベント（client_events.type）を必ず書く

---

## 1. Screen Inventory（棚卸し）
| Role | Screen name | Route | File path | Main component | Notes |
|---|---|---|---|---|---|
| Sales | Clients List | /sales/clients | TODO | TODO | 自org一覧 |
| Sales | Client Detail | /sales/clients/:id | TODO | TODO | 任命操作 |
| Direction | Assigned Clients | /direction/clients | TODO | TODO | 任命済みのみ |
| Direction | Client Detail | /direction/clients/:id | TODO | TODO | stage変更 |
| Support | All Clients | /support/clients | TODO | TODO | 全件 |

---

## 2. Field Map（画面ごと）
### 2.1 Sales / Clients List
Route: `/sales/clients`  
File: `TODO`  
Component: `TODO`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Row | クライアント名 | client.name | Display | clients.name | text | - | - | |
| Row | ステージ | client.stage | Display | clients.stage | client_stage | Direction/Support | stage-changed | |
| Row | Direction担当 | client.directionRepId | Display | clients.direction_rep_id | uuid | Sales | direction-owner-changed | nullなら未任命 |

### 2.2 Sales / Client Detail（任命）
Route: `/sales/clients/:id`  
File: `TODO`  
Component: `TODO`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Assign | Direction任命 | directionRepId | Input | clients.direction_rep_id | uuid | Sales | direction-owner-changed | |

### 2.3 Direction / Assigned Clients
Route: `/direction/clients`  
File: `TODO`  
Component: `TODO`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| List | クライアント名 | client.name | Display | clients.name | text | - | - | |
| List | ステージ | client.stage | Display | clients.stage | client_stage | Direction | stage-changed | 任命済みのみ |

### 2.4 Direction / Client Detail（stage変更）
Route: `/direction/clients/:id`  
File: `TODO`  
Component: `TODO`

| UI area | UI label | Internal name | Type | SSOT source | Type/enum | Who updates | Event | Notes |
|---|---|---|---|---|---|---|---|---|
| Stage | ステージ変更 | stage | Input | clients.stage | client_stage | Direction | stage-changed | 更新時は必ずevents追記 |

---

## 3. コード検索の観点（rg例）
```bash
rg -n "direction_rep_id|directionRepId|assignDirection" .
rg -n "\bstage\b|client_stage|ai-url-issued|lead" .
rg -n "client_events|stage-changed|direction-owner-changed" .
rg -n "ステージ|担当|任命|クライアント|一覧|詳細" .
```
