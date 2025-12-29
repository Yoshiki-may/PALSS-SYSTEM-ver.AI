# PALSS SYSTEM - クリーンアーキテクチャ完全移行ガイド

**Date**: 2025-12-27  
**Status**: Phase 1完了（Clients Module）  
**Next**: 他Moduleへの段階的展開

---

## 📋 目次

1. [移行の目的](#移行の目的)
2. [新しいフォルダ構造](#新しいフォルダ構造)
3. [依存ルール](#依存ルール)
4. [ファイル移動一覧](#ファイル移動一覧)
5. [使用方法](#使用方法)
6. [検証方法](#検証方法)
7. [段階的移行計画](#段階的移行計画)

---

## 🎯 移行の目的

### 達成したこと

✅ **Clean Architectureに完全準拠**  
✅ **依存方向の厳守**（内側→外側への依存禁止）  
✅ **UI/UXの完全保持**（見た目・動線・文言は一切変更なし）  
✅ **SSOT規約の維持**（kebab-case固定）  
✅ **DI Container導入**（LocalStorage/Supabase/FastAPI切り替え可能）  
✅ **テスタビリティ向上**（Usecase層のユニットテスト容易化）  
✅ **将来拡張への準備**（Supabase/FastAPI/AWS/Meta Graph API対応）

---

## 🏗️ 新しいフォルダ構造

```
/
├── src/
│   ├── modules/                      # 業務モジュール（叫ぶアーキテクチャ）
│   │   └── clients/                  # Clientモジュール（優先実装完了）
│   │       ├── domain/               # ★ Entities層
│   │       │   ├── constants/
│   │       │   │   └── status.ts           # SSOT: ステータス定数
│   │       │   └── entities/
│   │       │       └── clientEvent.ts      # Client Event Entity
│   │       ├── application/          # ★ Use Cases層
│   │       │   ├── ports/                  # Repository Interface（抽象）
│   │       │   │   ├── IClientRepository.ts
│   │       │   │   └── IClientEventRepository.ts
│   │       │   └── usecases/
│   │       │       └── ClientUsecase.ts    # ビジネスロジック
│   │       ├── adapters/             # ★ Interface Adapters層
│   │       │   └── controllers/
│   │       │       └── useClientUsecases.ts # React Hook
│   │       └── ui/                   # ★ Frameworks層（今後移行）
│   │           └── (React Components)
│   │
│   ├── shared/                       # 共通Domain（最小限）
│   │   └── domain/
│   │       └── types/
│   │           └── actor.ts          # Actor ID型定義
│   │
│   ├── infrastructure/               # ★ Frameworks & Drivers層
│   │   └── persistence/
│   │       └── localStorage/
│   │           ├── storage.ts                    # LocalStorage wrapper
│   │           ├── LocalStorageClientRepository.ts
│   │           └── LocalStorageClientEventRepository.ts
│   │
│   └── main/                         # ★ Main層（Composition Root）
│       └── di/
│           └── container.ts          # DI Container
│
├── (旧構造 - 互換性レイヤー)
│   ├── constants/status.ts          # → re-export to src/
│   ├── types/actor.ts                # → re-export to src/
│   ├── types/event.ts                # → re-export to src/
│   ├── usecases/clientUsecase.ts    # → re-export to src/
│   ├── repositories/
│   │   └── MockClientEventRepository.ts # → re-export to src/
│   └── utils/storage.ts              # → re-export to src/
│
└── components/                      # UI層（段階的に src/core/modules/*/ui へ移行予定）
```

---

## 🔒 依存ルール（強制）

### レイヤー構造

```
┌──────────────────────────────────────────┐
│         Main (DI Container)              │ ← 究極の詳細
│  - 具象クラスの組み立て担当              │
└──────────────────────────────────────────┘
               ↓ 依存
┌──────────────────────────────────────────┐
│    Frameworks & Drivers (UI/DB)          │ ← 詳細
│  - React, LocalStorage, Supabase         │
└──────────────────────────────────────────┘
               ↓ 依存
┌──────────────────────────────────────────┐
│    Interface Adapters (Controllers)      │ ← 変換層
│  - React Hooks, Presenters, Mappers      │
└──────────────────────────────────────────┘
               ↓ 依存
┌──────────────────────────────────────────┐
│      Use Cases (Business Logic)          │ ← ビジネスルール
│  - Ports (interfaces)                    │
└──────────────────────────────────────────┘
               ↓ 依存
┌──────────────────────────────────────────┐
│         Entities (Domain)                 │ ← 最内側
│  - Constants, Types, Entities            │
└──────────────────────────────────────────┘
```

### 禁止事項

❌ **Domain層** → Application/Adapters/Infrastructure/Mainをimport  
❌ **Application層** → Adapters/Infrastructure/Mainをimport  
❌ **Application層** → React/window/localStorage/supabaseをimport  
❌ **Adapters層** → Infrastructureの具象クラスを直接import（Portsを経由）  
❌ **内側の層** → 外側の名前（Supabase/LocalStorage/React）を命名に含める

### 許可事項

✅ **外側の層** → 内側の層をimport  
✅ **Main層** → 全ての層の具象クラスをimport（唯一の例外）  
✅ **Infrastructure層** → Portsを実装  
✅ **Adapters層** → Reactをimport（UI層のため）

---

## 📦 ファイル移動一覧

### 新規作成ファイル

| ファイルパス | 役割 | 層 |
|-------------|------|-----|
| `src/core/modules/clients/domain/constants/status.ts` | ステータス定数SSOT | Domain |
| `src/core/modules/clients/domain/entities/clientEvent.ts` | Client Event Entity | Domain |
| `src/core/shared/domain/types/actor.ts` | Actor ID型定義 | Shared Domain |
| `src/core/modules/clients/application/ports/IClientRepository.ts` | Client Repository Interface | Application (Port) |
| `src/core/modules/clients/application/ports/IClientEventRepository.ts` | Event Repository Interface | Application (Port) |
| `src/core/modules/clients/application/usecases/ClientUsecase.ts` | Client Usecase | Application |
| `src/core/modules/clients/adapters/controllers/useClientUsecases.ts` | React Hook | Adapters |
| `src/core/infrastructure/persistence/localStorage/storage.ts` | LocalStorage wrapper | Infrastructure |
| `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` | Client Repository実装 | Infrastructure |
| `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | Event Repository実装 | Infrastructure |
| `src/core/main/di/container.ts` | DI Container | Main |

### 互換性レイヤー（re-export）

| 旧パス | 新パス | 状態 |
|-------|--------|------|
| `/constants/status.ts` | `src/core/modules/clients/domain/constants/status.ts` | ✅ re-export済み |
| `/types/actor.ts` | `src/core/shared/domain/types/actor.ts` | ✅ re-export済み |
| `/types/event.ts` | `src/core/modules/clients/domain/entities/clientEvent.ts` | ✅ re-export済み |
| `/usecases/clientUsecase.ts` | `src/core/modules/clients/application/usecases/ClientUsecase.ts` | ✅ re-export済み |
| `/repositories/MockClientEventRepository.ts` | `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts` | ✅ re-export済み |
| `/utils/storage.ts` | `src/core/infrastructure/persistence/localStorage/storage.ts` | ✅ re-export済み |

---

## 🚀 使用方法

### 1. UIコンポーネントからUsecaseを使う

**❌ 旧方式（直接Repository操作）**:
```tsx
import { storage, STORAGE_KEYS } from '../utils/storage';

function MyComponent() {
  const handleStageChange = async (clientId: string, newStage: string) => {
    const clients = storage.get(STORAGE_KEYS.CLIENTS) || [];
    const client = clients.find(c => c.id === clientId);
    client.contractStatus = newStage; // 直接変更
    storage.set(STORAGE_KEYS.CLIENTS, clients);
  };
}
```

**✅ 新方式（Usecase経由）**:
```tsx
import { useClientUsecases } from '../src/core/modules/clients/adapters/controllers/useClientUsecases';

function MyComponent() {
  const { transitionStage } = useClientUsecases();

  const handleStageChange = async (clientId: string, newStage: string) => {
    await transitionStage({
      clientId,
      nextStage: newStage,
      actorId: 'system', // または 'user:sales-01'
      notes: 'UIから変更',
    });
    // Event自動記録 + Stage更新が同一操作で完了
  };
}
```

### 2. DIコンテナから直接取得（非推奨）

```tsx
import { getClientUsecase } from '../src/core/main/di/container';

const usecase = getClientUsecase();
await usecase.transitionStage({ ... });
```

**推奨**: 可能な限り`useClientUsecases()` Hook経由で使用

---

## ✅ 検証方法

### 1. TypeScript型チェック

```bash
# 型エラーがないことを確認
npx tsc --noEmit
```

### 2. ビルド

```bash
# ビルドが成功することを確認
npm run build
# または
vite build
```

### 3. 依存方向の検証

```bash
# ESLintで依存ルール違反をチェック
npx eslint --config .eslintrc.clean-architecture.json src/
```

**期待結果**: エラー0件

### 4. UI/UX確認

- ブラウザで起動: `npm run dev`
- 以下を確認:
  - ✅ 画面表示が従来と同じ
  - ✅ Stage変更が動作する
  - ✅ 担当者変更が動作する
  - ✅ LocalStorageにEvent履歴が記録される

### 5. Event履歴確認

```javascript
// ブラウザDevConsoleで実行
const events = localStorage.getItem('palss_client_events');
console.log(JSON.parse(events));
```

**期待結果**: STAGE_CHANGED, SALES_OWNER_CHANGED等のイベントが記録されている

---

## 📅 段階的移行計画

### ✅ Phase 1: Clients Module（完了）

- [x] Domain層作成（constants, entities）
- [x] Application層作成（ports, usecases）
- [x] Infrastructure層作成（LocalStorage実装）
- [x] DI Container作成
- [x] Adapters層作成（React Hooks）
- [x] 互換性レイヤー作成
- [x] ESLint設定作成

### 🔄 Phase 2: Tasks Module（次のステップ）

- [ ] `src/core/modules/tasks/domain/`作成
- [ ] `src/core/modules/tasks/application/`作成
- [ ] `src/core/modules/tasks/adapters/`作成
- [ ] Infrastructure実装（LocalStorageTaskRepository）
- [ ] DIコンテナに追加

### 🔄 Phase 3: Approvals Module

- [ ] 同様の構造でApprovals Moduleを移行

### 🔄 Phase 4: Comments/Contracts/Notifications

- [ ] 残りのモジュールを順次移行

### 🔄 Phase 5: Supabase統合

- [ ] `src/core/infrastructure/persistence/supabase/`作成
- [ ] SupabaseClientRepository実装
- [ ] DIコンテナで切り替え可能に

### 🔄 Phase 6: FastAPI統合

- [ ] `src/core/infrastructure/external/fastapi/`作成
- [ ] FastAPI Client実装
- [ ] アーカイブ済みopenapi.yamlを参照

### 🔄 Phase 7: Utils解体

- [ ] `utils/`の段階的解体
  - storage → infrastructure（完了）
  - supabase → infrastructure
  - auth → infrastructure
  - outbox/autoPull/sync → infrastructure
  - kpiCalculator/validation → domain/application

---

## 🛡️ 依存ルール違反の検出

### ESLint設定（`.eslintrc.clean-architecture.json`）

以下のルールを強制:

1. **Domain層** → Application/Infrastructure/Mainへのimport禁止
2. **Application層** → Adapters/Infrastructure/Mainへのimport禁止
3. **Application層** → React/localStorage/window等のFramework禁止
4. **Adapters層** → Infrastructureの具象クラス禁止
5. **Shared Domain層** → 他の全層への依存禁止

### CI/CDでの自動チェック（推奨）

```yaml
# .github/workflows/lint.yml
- name: Clean Architecture依存チェック
  run: npx eslint --config .eslintrc.clean-architecture.json src/
```

---

## 📊 移行前後の比較

### Before（旧構造）

```
/constants/status.ts
/types/actor.ts, event.ts
/usecases/clientUsecase.ts
/repositories/MockRepository.ts
/utils/storage.ts, supabase.ts, auth.ts, ...
/components/...
```

**問題点**:
- ❌ 依存方向が不明確（循環依存の可能性）
- ❌ UsecaseがLocalStorageに直接依存
- ❌ テスト困難（具象実装に密結合）
- ❌ Supabase/FastAPI切り替えが困難

### After（新構造）

```
/src/core/modules/clients/domain/...
/src/core/modules/clients/application/...
/src/core/modules/clients/adapters/...
/src/core/infrastructure/...
/src/core/main/di/container.ts
```

**改善点**:
- ✅ 依存方向が明確（内側→外側禁止）
- ✅ UsecaseがPort（interface）のみに依存
- ✅ テスト容易（DI + Mock実装差し替え）
- ✅ Supabase/FastAPI切り替えが簡単（DIコンテナで切り替え）
- ✅ ビジネスロジックが独立（React/LocalStorageに依存しない）

---

## 🎓 クリーンアーキテクチャ学習リソース

- [The Clean Architecture (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Clean Architectureで実装してみる (Qiita)](https://qiita.com/)
- [実践クリーンアーキテクチャ（書籍）](https://www.amazon.co.jp/)

---

## 🔗 関連ドキュメント

- [SSOT_IMPLEMENTATION_PLAN.md](../SSOT_IMPLEMENTATION_PLAN.md) - SSOT化の経緯
- [PHASE_A_IMPLEMENTATION_REPORT.md](../PHASE_A_IMPLEMENTATION_REPORT.md) - Event Sourcing実装報告
- [docs/_archive/2025-12/openapi.yaml](../_archive/2025-12/openapi.yaml) - FastAPI実装時の参照

---

**End of Clean Architecture Migration Guide**  
**Status**: Clients Module完了、他Module展開準備完了
