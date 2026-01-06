目的は「白画面（クラッシュ）を全ページでゼロにし、SSOT準拠のデータ配線を恒久化する」ことです。

---

あなたは PALSS SYSTEM の現状分析・原因特定・リファクタリングのプロです。  
いま複数ページで白画面（Uncaught error）が起きており、原因は **(1) データ形崩れ（undefined参照）** と **(2) Supabase/LocalStorage/Mockの混線** と **(3) 差分pullの取りこぼし＆lastPulledAt汚染** と **(4) members(role/org)解決の不整合** が絡み合っています。  

すでに部分的な改善（wiring trace、logout整備、clients差分pullの一部修正、clientDataでの統合など）が入っていますが、PlanのPhase0〜7を完了させて **全ページで落ちない状態** を作る必要があります。

---

# 0. 絶対条件（破ったらやり直し）
- **UI/UX変更禁止**（見た目・導線・文言・画面構成は原則維持。必要な場合は最小のフェイル表示のみ）
- **Figma由来データ参照禁止**
- **SSOT準拠**：正本はSupabase。LocalStorageはキャッシュ/互換層（壊れても再生成できる設計）
- **白画面（真っ白）を発生させない**：欠損/0件/未ロード/権限不足でもクラッシュ禁止
- 変更は段階的に：**Phaseごとに「修正レポート（日本語）＋git diff＋検証手順/結果＋触ったファイル一覧」**を必ず出す
- 既存コードのコンフリクト記号（<<<<<<< 等）が残っていたら最優先で除去し、ビルド通過を確保する

---

# 1. 完了定義（Done）— “全ページで落ちない”の具体
以下がすべて成立して初めて完了とする。

## 1.1 Crash Zero（全ページ）
- ログイン後、主要ページ（Sales / Control / Executive / Clients / ClientDetail / PALSS AI 等）を遷移しても白画面ゼロ
- 例外が起きても「ページ単位でフェイルセーフ表示」になり、原因ログが必ず残る

## 1.2 SSOT Dataflow
- Supabaseから取得 → 正規化（Normalizer）→ Domain → Cache（任意）→ UI の順で統一
- “画面がlocalStorageを直読みして落ちる”を無くす（少なくともクラッシュしない）

## 1.3 Incremental Pull
- 初回はFull Pull（差分条件なし）
- 差分は取りこぼしなし（`gt`→`gte`、またはsince保存ルールで同等を達成）
- lastPulledAtは “取得データの最大updated_at” で保存し、now保存は禁止
- lastPulledAt汚染（未来値/不正形式）でもFull Pullへフォールバック

## 1.4 members (SSOT Gate)
- auth.session → members(role/org) が単一フローで解決
- members未作成/未解決でも落ちない（待機/初期化中として扱う）
- roleに基づくルート/表示が一貫

## 1.5 Cache Resilience
- localStorageが壊れていてもクラッシュしない
- キャッシュはバージョニング＆マイグレーションがある
- Clear Site Dataに頼らない

---

# 2. 実行戦略（Phase0〜7を順番に完了させる）
**Phase0（観測）→ Phase1（正規化）→ Phase2（入口統一）→ Phase3（差分pull）→ Phase4（members）→ Phase5（ページガード）→ Phase6（キャッシュ戦略）→ Phase7（監査＆再発防止）**

「白画面根絶」を先に達成し、その後にSSOT統合の完成度を上げる。

---

# Phase 0 — 観測基盤（白画面を必ず捕まえる／真っ白を避ける）
## 目的
- 例外を必ず捕捉して原因を特定できるようにする
- 真っ白（Reactツリー崩壊）にならず最小のフェイル表示で止める

## 実装要件
1) **Global Error Capture**
   - `window.addEventListener('error', ...)`
   - `window.addEventListener('unhandledrejection', ...)`
   - 収集項目：message/stack/URL/path/dataMode/userId/lastPulledAtなど可能な範囲
   - ログは `console.error` に統一し、プレフィックス（例：`[GLOBAL_ERROR]`）で検索できるようにする
2) **Trace統合**
   - 既存 `VITE_WIRING_TRACE=1` があるなら統合（同じ仕組みに寄せる）
3) **Page-level ErrorBoundary**
   - App全体を1つのBoundaryで包むと原因が見えにくいので、“ページコンテナ単位”で包む
   - フォールバック表示は最小（例：`"表示中に問題が起きました。再読み込みしてください"`）
   - ただし例外は必ず console に出す（隠さない）

## Done条件
- どのページで落ちても「最初の例外」がConsoleに残る
- 真っ白ではなく最低限のフェイル表示が出る（UI/UX最小）

---

# Phase 1 — Domain Normalizer（欠損補完）＋ キャッシュ移行で undefined参照クラッシュ全廃
## 目的
- `undefined.substring` などの “データ形崩れクラッシュ” を構造的に根絶
- Clientsを起点に、同パターンをページ横断で横展開

## 背景（確定クラッシュ例）
- `convertDBClientToClientData` が `dbClient.company.substring(...)` を直呼び → `company` undefined で落ちる  
この種の落ち方は、他ページにも同様に潜んでいる前提で対応する。

## 実装要件（Clients）
1) `normalizeClient(raw)`（唯一の入口）
   - 必須：`id, name, company, createdAt, updatedAt`
   - 補完：companyが無ければ name、nameも無ければ `'未設定'`
   - 文字列操作は `.slice()` + デフォルトで安全に
   - snake_case/camelCaseを吸収（例：`sales_rep_id` → `salesRepId`）
   - stage/contractStatusの揺れを吸収
2) `convertDBClientToClientData` は normalize済み入力前提に変更
3) キャッシュ移行（LocalStorage）
   - `getAllClients()` の入口で “壊れたレコードを補完→再保存”
   - id欠損など致命的なものだけ除外し、ログを出す（クラッシュ禁止）
4) Supabase→cacheの書き込みも normalize済みdomainを保存（raw保存禁止）

## 横展開（Tasks/Contractsなど）
- `normalizeTask`, `normalizeContract` などを必要に応じて追加
- ただし最初は “クラッシュの出ているところから” 優先的に適用

## Done条件
- ExecutiveDashboard含むクライアント参照ページで白画面が再現しない
- localStorageに壊れたclientsが残っていても起動/遷移できる

---

# Phase 2 — Repository/QueryServiceの入口統一（ページごとの混線根絶）
## 目的
- Supabase / mock / localStorage の混在でページ마다挙動が変わる問題を止める
- “取得/作成/更新” の入口を統一し、同じ正規化を通す

## 実装要件
1) Entityごとに入口を作る（既存があるなら統合）
   - ClientsRepository（list/getById/create/update）
   - TasksRepository（listByClient 等）
   - ContractsRepository etc
2) Repositoryの返却は
   - `data` と `error` を明示（throwで白画面禁止）
3) UIは repository に寄せる（段階的に）
   - 直で localStorage を触る箇所は削減
4) “作成後の反映”を統一
   - create成功 → cache/storeに確実に反映 → 画面遷移で消えない

## Done条件
- Clientsの一覧/詳細/追加が同一入口・同一正規化で動く
- 画面遷移で “見える/見えない” が揺れない

---

# Phase 3 — Incremental Pullの恒久修正（取りこぼし＆lastPulledAt汚染ゼロ）
## 目的
- 差分pullで突然0件になる事故を根絶
- lastPulledAtは常に妥当な値で保たれる

## 実装要件
1) `gt`→`gte`（同値取りこぼし防止）
2) 初回はFull Pull（lastPulledAt未設定/不正ならupdated_at条件なし）
3) lastPulledAt保存は「取得データの最大updated_at」（now保存禁止）
4) 不正値（未来、パース不可、空）を検知してFull Pullへフォールバック
5) 連続0件時の安全弁（1回だけFull Pull）

## Done条件
- `updated_at == since` でも落ちない/取りこぼしない
- 初回でも既存データが確実に取れる

---

# Phase 4 — SSOT Gate（members role/org）解決を単一化
## 目的
- role未解決が原因でページが落ちたり、想定外画面に飛ぶ問題を止める

## 実装要件
1) `resolveMemberContext()`（単一関数）
   - inputs: auth session（user.id）
   - outputs: role, org_id, userId
2) 未解決状態の扱い
   - members未作成/取得遅延でもクラッシュ禁止
   - loading状態として扱い、ページガードで待機
3) role→遷移先決定ロジックも1箇所に統一
4) RLSで0件でも落ちない（0件＝空として扱う）

## Done条件
- members未解決で白画面にならない
- roleによる分岐が一貫

---

# Phase 5 — 全ページ共通の “Loading/Empty/Nullガード” を適用
## 目的
- 遷移タイミングやpull更新タイミングで `undefined` が一瞬出ても落ちない

## 実装要件
1) ページ共通の状態モデル
   - loading / ready / empty / error を統一
2) “存在前提の直参照”を禁止
   - `client.name` の前に存在チェック
   - 見つからない場合は Loading/Empty 表示
3) ナビゲーション前のID検証
   - idが無い/空なら遷移しない
4) 既存UIを崩さず、最小表示で止める（UI/UX不変）

## Done条件
- どのページでも “undefined参照” で落ちない

---

# Phase 6 — LocalStorageキャッシュ戦略（バージョン管理・移行・復旧）
## 目的
- Clear Site Data依存を消す
- 壊れたキャッシュが二度と白画面のトリガーにならない

## 実装要件
1) キャッシュバージョン（例：`palss.cache.version`）
2) 起動時/読み込み時にバージョンチェック
   - 不一致なら移行 or 再生成
3) raw保存禁止
   - 正規化済みdomainのみ保存
4) 壊れたレコード補完
   - 欠損フィールド補完して再保存

## Done条件
- 壊れたlocalStorageが残っていても落ちない
- 必要なら自動で補完/再生成される

---

# Phase 7 — SSOT準拠監査（Runtime Rules）＋再発防止
## 目的
- “また混線して白画面が戻る”を止める
- 開発規約として残す

## 実装要件
1) docs追加：`docs/ssot/runtime/SSOT_RUNTIME_RULES.md`（短くても必須）
   - Supabaseが正本
   - Normalizer経由
   - Incremental Pull規約
   - members解決規約
   - UI直参照禁止（substring直呼び禁止）
2) 簡易チェック（lintが無理ならrgベースでも良い）
   - `localStorage.getItem(` の散在
   - `substring(` の危険箇所
   - snake_case直参照
3) 既存レポート更新
   - `GLOBAL_STABILITY report` を最新状態に更新（Phase0〜7の実装状況、検証結果、残課題）

## Done条件
- 再発防止のルールが明文化されている
- レポートが現状と一致している

---

# 3. 実装の進め方（必須）
- Phaseごとに commit（推奨）
- Phase0/1で白画面ゼロが確認できてからPhase2以降へ
- 例外が起きたら隠すのではなく “正規化/ガード” で消す

---

# 4. 検証（必須）
最低限、以下を “実行した体で” 書かずに、可能な範囲で実行または再現手順を提示すること。
- login → ExecutiveDashboard 遷移 → Clients → ClientDetail → PALSS AI → logout → login  
  を繰り返して白画面ゼロ
- localStorageに壊れたclients（company欠損）を意図的に入れても落ちない（補完される）
- incremental pullで `updated_at == since` でも0件にならない

---

# 5. 出力（必須）
Phaseごとに必ず、以下を **日本語**で出す。

## 5.1 修正レポートテンプレ
- `REPORT — GLOBAL_STABILITY PhaseN`
  - 目的
  - 原因（観測した事実）
  - 修正内容（ファイル別）
  - SSOT準拠チェック（正本・変換・キャッシュ）
  - 検証手順と結果（実行できなければ手順と期待値、実行できたら結果）
  - リスクとロールバック
  - 次フェーズ
- `git diff`（省略禁止）
- 触ったファイル一覧

## 5.2 最後に必ず行うこと（重要）
- 既存の `GLOBAL_STABILITY report` を更新し、Phase0〜7の実装状況と検証結果を反映すること

---

# 6. 実行開始
上記のPhase0〜Phase7を **順番通りに** 実装し、各Phaseのレポートと差分を出してください。
（UI/UX不変、Figma参照禁止、白画面ゼロ、SSOT準拠）

--- 