# ダッシュボードカード自由カスタム P0仕様書

## 目的
本ドキュメントは、PALSS SYSTEMにおけるダッシュボードのカードカスタマイズ機能をP0仕様として定義するものである。既存のSSOT（Single Source of Truth）および所有権モデルとの**整合**を維持しつつ、ユーザーが自らの業務**文脈**に最適化された情報空間を構築できることを目的とする。

## 1. 固定仕様（変更禁止宣言 / 整合）
以下の仕様はシステムの根幹をなすものであり、カスタマイズの対象外とする。

- **Supabase SSOT**: `public.clients` を正とし、全データはここから供給される。
- **可視範囲ガード**: `visibleClients` はロール（Sales/Direction/Support/Client）ごとに `OwnershipPolicy` で厳格に管理される。権限を超えたデータの閲覧は**誠実**なシステム運用の観点から不可とする。
- **KPI定義**: `DashboardQueryService` で定義された指標計算式は固定とする。ユーザーによる定義変更は不可。
- **未SSOT対応**: `tasks` や `approvals` 等、現時点でSSOT化されていないデータは「未対応」として扱い、空データ表示と内部ログ出力に留める。UIの文言変更は行わない。
- **UIトーン**: 既存の機能美を維持し、過度な装飾を排した**節度**あるデザインを維持する。

## 2. Plan（P0決定事項チェックリスト / 最小十分）
**最小十分**な情報設計を実現するため、以下の項目をP0として確定する。

- [ ] カードの表示/非表示の切り替え機能
- [ ] ドラッグ&ドロップによるカードの順序入れ替え機能
- [ ] カードサイズの変更（S/M/L: グリッド幅連動）
- [ ] ロール別初期プリセット（Sales / Direction / Support / Client）
- [ ] カスタムレイアウトのlocalStorageへの保存と復元（My Preset）
- [ ] プリセット状態へのリセット機能
- [ ] カード固有の基本フィルタ（期間: Day/Week/Month, 範囲: Mine/Team）
- [ ] カードクリックによるドリルダウン（既存詳細画面への遷移）

## 3. P0詳細仕様（誠実・機能美・余白）

### 3.1 カスタマイズ範囲とガード
ユーザーはカードの配置と見え方を自由に変更できるが、データそのものの整合性はシステムが保証する。

- **保存単位**: `DashboardLayout` オブジェクトとして、`userId` および `role` ごとに `localStorage` に保存する（P0）。
- **Reset**: リセット実行時は、`localStorage` のエントリを削除し、ロールごとのデフォルトプリセットを再ロードする。
- **共通UX**:
    - **ドリルダウン**: カードは詳細情報への入り口であり、クリックにより関連する詳細ビューへ遷移する。
    - **期間フィルタ**: デフォルトは `Month` とし、直近の動向を確認する際は `Day` や `Week` へ切り替え可能。
    - **今日/期限の強調**: 期限切れや今日のタスクは、背景色やアイコンで**節度**を持って強調し、ユーザーの意思決定を支援する。

### 3.2 レイアウトと余白
カード間の**余白**を適切に保つことで、情報の**機能美**を際立たせる。

- **Sサイズ**: 1カラム幅。単一のMetric（数値）表示に最適。
- **Mサイズ**: 2カラム幅。Trend（ミニチャート）や短いList表示に最適。
- **Lサイズ**: 3カラム幅（またはフル幅）。詳細なListやAlert表示に最適。

## 4. ロール別カードカタログ（文脈に応じたIntent）

| CardId | Type | Intent (意図) | 文脈とKPIの意味 | DrillDown先 |
| :--- | :--- | :--- | :--- | :--- |
| `sales-assigned-count` | Metric | 担当件数の把握 | Salesの業務**文脈**における現在のアクティブ案件数。 | `my-clients` |
| `sales-mrr-actual` | Metric | 成果の可視化 | 確定した売上（MRR）によるモチベーション維持。 | `kpi-reports` |
| `direction-approval-pending`| Alert | ボトルネック解消 | 承認待ちによる進行停止を防ぐための**誠実**なアラート。 | `direction-approvals` |
| `direction-task-overdue` | List | 遅延の検知 | 期限を過ぎたタスクを即座に特定し、リカバリを促す。 | `tasks` |
| `support-waiting-response` | Metric | 誠実な対応 | クライアントからの返信待ち件数。**誠実**なコミュニケーションの維持。 | - |

## 5. 図示（残響）

### 5.1 情報構造
情報の流れを整理し、ユーザーに**残響**（明快な印象）を与える。

```mermaid
graph TB
    User[ユーザー]
    Layout[ダッシュボードレイアウト]
    Query[DashboardQueryService]
    
    User -->|ログイン| Policy[OwnershipPolicy]
    Policy -->|visibleClients| Query
    Query -->|KPIデータ| Layout
    
    subgraph Storage [保存層]
        Custom[My Preset / localStorage]
        Preset[Role Preset / 定数]
    end
    
    Layout -->|Load| Storage
    Storage -->|存在| Custom
    Storage -->|不在| Preset
```

### 5.2 状態遷移
プリセットからカスタム、そしてリセットへの流れ。

```mermaid
stateDiagram-v2
    [*] --> プリセット表示: 初回ログイン
    プリセット表示 --> カスタム編集: 編集ボタン
    カスタム編集 --> 保存完了: 保存ボタン
    保存完了 --> カスタム表示
    カスタム表示 --> カスタム編集: 再編集
    カスタム表示 --> プリセット復元: リセットボタン
    プリセット復元 --> プリセット表示
```

### 5.3 レスポンシブワイヤー（ASCII）
**最小十分**な情報配置の規格。

```text
Desktop (1025+px): 3カラム
+------------------------------------------+
| Header (Search, Profile, Board Switcher) |
+-----------+--------------+---------------+
| Card (S)  | Card (S)     | Card (S)      |
+-----------+--------------+---------------+
| Card (L / Full Width Alert)              |
+--------------------------+---------------+
| Card (M)                 | Card (M)      |
+--------------------------+---------------+

Mobile (〜767px): 1カラム
+------------------------+
| Header                 |
+------------------------+
| Card (S)               |
+------------------------+
| Card (S)               |
+------------------------+
| Card (L / Alert)       |
+------------------------+
```

## 6. 実装バックログ（節度ある分解）

### Phase 1: 基盤（P0）
1. **PR1-1: DashboardLayout型定義** (`src/types/dashboardLayout.ts`)
2. **PR1-2: localStorage保存ユーティリティ** (`src/utils/dashboardLayout.ts`)
3. **PR1-3: ロール別初期プリセット定義** (`src/config/dashboardPresets.ts`)

### Phase 2: カタログ化（P0）
4. **PR2-1: カードID定数化** (`src/constants/cardIds.ts`)
5. **PR2-2: CardRegistryの実装** (`src/components/dashboard/CardRegistry.tsx`)

### Phase 3: UI/UX（P0）
6. **PR3-1: DashboardContainerの実装**
7. **PR3-2: ドラッグ&ドロップ（DnD）機能の統合**
8. **PR3-3: サイズ変更/表示切替 UI**
9. **PR3-4: 期間・範囲フィルタの実装**

### Phase 4: 置換（P0）
10. **PR4-1: SalesBoardへの適用**
11. **PR4-2: DirectionDashboardへの適用**
12. **PR4-3: ExecutiveDashboardへの適用**

