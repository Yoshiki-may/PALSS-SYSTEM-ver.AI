# GLOBAL_STABILITY_PLAN.md — 白画面（クラッシュ）根絶 & SSOT準拠の全体リファクタリング計画
Date: 2025-12-31  
Target: PALSS SYSTEM（React + Vite / Supabase + LocalStorage混在フェーズ）  
Goal: **全ページで白画面（Uncaught error）をゼロ**にし、SSOT準拠で「壊れないデータ流れ」に統一する。  
Scope: 画面遷移・データ取得・変換・キャッシュ・SSOT Gate・差分pull・ページガード・例外ハンドリング  
Non-goal: UI/UX刷新（見た目・導線・文言の変更は禁止。必要なら“表示崩れない最小”のみ）

---

## 0. 現状の“白画面”の正体（共通メカニズム）
白画面＝Reactがレンダリング中に例外で落ちてツリーが壊れている状態。  
今回確認できた確定例：
- `TypeError: Cannot read properties of undefined (reading 'substring')`
  - 発生元: `convertDBClientToClientData (clientData.ts)`
  - 経路: `getAllClients → loadOrganizationQueryInput → ExecutiveDashboard`

これは “ExecutiveDashboard固有” ではなく、**「データ形が崩れた時に落ちるコードが全ページに散在している」**ことを示す。

---

## 1. リファクタリングの基本原則（全Step共通）
### 1.1 絶対条件
- **UI/UX不変**（画面・導線・表示文言は原則維持）
- **Figma由来データ参照禁止**
- **SSOT準拠**（Supabaseが正本。LocalStorageはキャッシュ/暫定互換層）
- **壊れたデータが混入しても白画面にしない**（例外を出さずにフェイルセーフ）
- 変更は段階的に（Phaseごとに「修正レポート＋git diff＋検証」）

### 1.2 目標アーキテクチャ（短く）
- **Repository/QueryService**：Supabase ↔ Domain変換の唯一の入口
- **Domain Normalizer**：snake_case→camelCase、必須フィールド補完、型の揺れ吸収
- **SSOT Gate**：auth.session → members(role/org) → access条件
- **Cache Layer**：LocalStorageは “表示用キャッシュ” としてのみ（壊れても再生成できる）
- **Incremental Pull**：初回full pull＋以降差分（`gt`→`gte`等の取りこぼし対策済み）

---

## 2. Phase構成（全ページに効く順番）
この計画は **Phase 0〜Phase 7**。  
「原因特定→止血→再発防止→SSOT統一」の順で確実に収束させる。

---

# Phase 0 — 観測基盤の確立（白画面を“必ず捕まえる”）
## 目的
- 白画面の根因をページ横断で自動収集できるようにする
- “どのページ/どのデータ/どの変換”で落ちたかを確定できるログを作る

## 実装
1) **Global Error Capture**
   - `window.onerror` / `window.onunhandledrejection` を1箇所で捕捉
   - エラー内容・スタック・現在ルート・DataMode・ユーザーID（あれば）をログ
2) **Debug Trace Toggle**
   - `VITE_WIRING_TRACE=1` で詳細ログをON（既存があれば統合）
3) **Page Boundary（最小）**
   - React ErrorBoundaryを “ページコンテナ単位” に設置（UIは崩さず、白画面を防ぐ）
   - ただし「例外を隠す」のではなく、**consoleに根因を必ず出す**
   - 表示は “Loading/再読み込み誘導” 程度の最小に抑える

## Done条件
- 白画面が発生しても「どのコンポーネント/どの行」で落ちたか確定できる
- 白画面で“完全真っ白”にならず、最低限のフェイル表示になる（UI変更最小）

---

# Phase 1 — Domain Normalizer（必須フィールド補完）でクラッシュを根絶
## 目的
- `undefined.substring` のような **データ不整合によるクラッシュを全廃**
- すべてのページが「欠損があっても落ちない」状態にする

## 方針
- 画面側での “直参照” を減らし、**Domain変換層で必須値を保証**する
- “最低限必要なフィールド”を定義し、欠損は補完 or 安全値にする

## 実装（Clientを例）
1) `normalizeClient(raw)` を作り、以下を保証
   - `id: string`
   - `name: string`（なければ company or '未設定'）
   - `company: string`（なければ name or '未設定'）
   - `createdAt/updatedAt: string`（ISO。無ければ now）
   - `stage/contractStatus` は domainの正規値へ（enum/文字列揺れ吸収）
2) `convertDBClientToClientData` は **必ず normalize済みを前提**にする
3) localStorageの既存データに対して
   - 入口（例：getAllClients）で **一度だけマイグレーション補完**して再保存
   - “壊れたレコードは弾く”のではなく“補完して残す”を優先（SSOT準拠）

## Done条件
- clientsが欠損しても全ページでクラッシュしない（ExecutiveDashboard含む）
- 変換ロジックが散在せず、Normalizerが正本になっている

---

# Phase 2 — Repository/QueryServiceの入口統一（SSOT準拠の配線固定）
## 目的
- Supabase→LocalStorage→UI の流れがページごとにバラバラで壊れるのを止める
- 「作成はSupabase、一覧はmock」などの混線を根絶する

## 実装
1) 主要エンティティごとに “唯一の入口” を作る
   - ClientsRepository
   - TasksRepository
   - ContractsRepository
   - etc
2) Repositoryは必ず
   - Supabase row → normalize → domain を返す
   - エラーは throw ではなく “結果+error” で返し、UIは落ちない
3) “UIが直接localStorageを読む”箇所を減らし
   - 入口を repository に寄せる（段階的に）

## Done条件
- 各ページが同じデータ入口を使い、同じ正規化を経由する
- ページ遷移時にデータソースが変わって崩れない

---

# Phase 3 — Incremental Pull（差分取得）の恒久修正 & 初回Full Pull
## 目的
- `gt`の取りこぼし、初回now保存、lastPulledAt汚染などで “突然0件”になる事故を根絶

## 実装
1) 差分条件を `gt`→`gte` に変更（同値取りこぼし防止）
2) 初回（lastPulledAt未設定/不正）＝ Full Pull（filter無し）
3) lastPulledAtは “取得データの最大updated_at” を保存（now保存禁止）
4) 0件が連続する場合の安全弁（1回だけfull pullにフォールバック）

## Done条件
- clientsが突然0件にならない
- “初回でも必ず既存データが取れる”

---

# Phase 4 — SSOT Gate（members role/org）と RLS整合
## 目的
- membersが取れない/role未解決でページガードが落ちる問題を根絶
- 「ログインはできるが権限/所属が未確定」状態を安全に扱う

## 実装
1) auth.session → members の解決を単一関数に
   - `resolveMemberContext()`（role, org_id, user_id）
2) membersが未登録の場合
   - 落とさない（“待機/初期化中”扱い）
3) RLSがある場合
   - 読み取りで0件になってもクラッシュしない設計（表示は0件）
4) roleに応じたルーティング先決定も1箇所に

## Done条件
- members未解決でも白画面にならない
- role決定がページごとに散在しない

---

# Phase 5 — ページ共通ガード（“undefined参照”を絶対に起こさない）
## 目的
- 全ページで「未ロード/0件/欠損/一時不整合」を安全に扱う

## 実装
- 共通のロード状態（loading/error/empty/ready）を定義し、ページに適用
- “clientが見つからない”などのケースは必ず
  - return Loading/Empty
  - 例外throw禁止
- ナビゲーション前の存在チェック（idが空なら遷移しない）

## Done条件
- どのページ遷移でも“真っ白”にならない
- 欠損はUIでフェイルセーフ表示に落ちる（UI変更は最小）

---

# Phase 6 — LocalStorage キャッシュ戦略の整理（壊れたキャッシュで落ちない）
## 目的
- 既存キャッシュが壊れていても “再生成”できるようにする

## 実装
1) キャッシュのスキーマバージョンを付与（例：`palss.cache.version`）
2) 読み込み時にバージョンチェック
   - 不一致ならクリア/移行
3) 正規化済みの domain のみ保存（raw保存禁止）
4) “壊れたレコード”を検知したら補完して保存し直す

## Done条件
- Clear Site Data不要になる
- 壊れたキャッシュが白画面のトリガーにならない

---

# Phase 7 — SSOT準拠チェック（監査）と再発防止ドキュメント
## 目的
- “また同じ混線が起きる”を止める（ルールの明文化）

## 実装
- `docs/ssot/runtime/SSOT_RUNTIME_RULES.md` を追加
  - 正本はSupabase
  - Normalizer経由
  - Incremental Pullのルール
  - members解決のルール
  - UIで直参照しない（例：substring直呼び禁止）
- lint的な簡易チェック（rgルールでも可）
  - `.substring(` の直前に `?.` が無い箇所
  - `localStorage.getItem` 直参照の散在
  - snake_case直参照の散在

## Done条件
- 以後の開発で同じ原因が混入しにくい

---

## 3. 最終E2E（全ページ共通）
- [ ] ログイン→各ボード/各ページ遷移で白画面ゼロ
- [ ] clientsが欠損/0件でも落ちない
- [ ] localStorageが壊れても復旧できる（少なくともクラッシュしない）
- [ ] Supabase差分pullで取りこぼしがない（gt→gte/初回full pull）
- [ ] members解決が安定し、roleに応じた動作が一貫
- [ ] SSOT準拠（正本がSupabase、キャッシュは補助、変換は一箇所）

---

## 4. 実行手順（運用）
- Phaseごとに commit
- まず Phase0/1 で “白画面ゼロ” を達成してから、SSOT統合を進める
- ログ（WIRING_TRACE）で改善を確認しながら進む
