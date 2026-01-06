# PLAN.md — Supabase統合の詰まり根絶 Plan（Step 1〜5）
Date: 2025-12-31  
Target: PALSS SYSTEM（React + Vite）  
Scope: フロント（認証・データモード・ログイン導線・role取得・初期化）  
Goal: **Supabase config が存在するなら必ず Supabase で動く**状態に固定し、mock/ローカル復元/固定招待チェック混在で詰まる問題を根絶する。  
Non-Goal: UI/UX刷新、画面構成変更、Figma由来データの参照・移植、機能追加（最小限の内部doc追加はOK）

---

## 0. 背景（いま詰まっている“構造”）
このPlanが潰す問題は「単発バグ」ではなく **“落ち先が複数ある”** ことによる恒常的詰まり。

### 0.1 典型症状
- Supabaseでログインしたいのに **裏でmockログイン/ローカル復元に落ち続ける**
- `LoginModal`（またはログインUI）が **invitedUsers（固定招待）** 前提で Supabaseユーザーを弾く
- `App.tsx` が Supabase session を正として復元せず、`getCurrentUser/mockDatabase` を正にしている  
  → Supabaseログインしても `isLoggedIn` / `role` が立たない
- `users / profiles / members` が混在して参照先がズレる  
  → 画面やガードが想定外のテーブルを引きにいく
- `LandingPage` 等が **常にmock初期化/開発用ロール切替** を走らせて混乱する

### 0.2 不変条件（絶対）
- **UI/UXは変更しない**（見た目/導線/文言は原則維持。必要でも最小限）
- **Figma由来データを参照しない**（このPlanは“コードと実DB運用の整合”のみ）
- **mock運用は残す**（Supabase configが無い環境では従来通りmockで動く）
- Supabase運用時の role/プロフィールの正本は **members**（混在を解消 or 1箇所に封じ込め）
- Stepごとに必ず **「修正レポート＋差分（git diff）＋検証結果」** を出す
- Stepごとにできれば **1 commit**（後戻りを容易にする）

---

## 1. 用語（このPlan内の定義）
- **Supabase config**：`VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` が両方存在する状態  
- **DataMode**：アプリが利用するデータ源/認証源のモード（例：`supabase` / `mock`）  
- **force mock**：開発者が明示的に mock を強制する手段（もし既存で存在するならそれを“唯一の形”に統合する）  
- **invitedUsers**：固定オブジェクト/固定配列などで“招待済み”を判定する仕組み（mock専用として扱う）  
- **members**：Supabase運用時のSSOT（role/プロフィールの正本）

---

## 2. 事前準備（Preconditions）
- `.env` または `.env.local` に以下がある（ローカル検証用）
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Supabase側に `members` が存在し、role列（例：`members.role`）がある  
  ※DB側の詳細はこのPlanの範囲外だが、role取得の正本はmembersに固定する
- 作業開始前に（任意）
  - localStorageを一度クリアして「残骸なし」の挙動を確認  
  ※ただし本Planは「残骸があってもSupabase優先」にするのが目的なので、必須ではない

---

## 3. 実行ルール（Step共通）
各Stepは必ずこの形式で完結させる：

### 3.1 成果物（必須）
- **修正レポート**（目的 / 変更点 / 影響範囲 / 検証 / リスク / 次Step）
- **差分（git diff）**
- **触ったファイル一覧**
- **検証結果**（最低：起動/ログイン/リロード/ログアウト、必要に応じてconsole・network確認）

### 3.2 進行方法（推奨）
- Stepごとにcommit（例：`RM-AUTH-STEP1 DataMode+Supabase init`）
- 可能な限り「機能を増やさず」「入口を一本化する」修正に徹する
- “分岐を増やす”のではなく、**判定関数を一本化して分岐を減らす**

---

# Step 1 — DataMode と Supabase初期化を“唯一の入口”に固定（最重要ブロッカー）
## 目的
- **Supabase config があるなら必ず Supabaseに落ちる**状態を保証する
- DataMode判定・supabase生成・fallback（mock）を **1箇所に集約**し、判定散在を根絶する

## 期待する最終状態（設計イメージ）
- `hasSupabaseConfig()`：envが揃っているか
- `resolveDataMode()`：最終的なモードを決める（**Supabase優先**）
- `getDataMode()`：アプリ全体がこれだけを見る
- `createSupabaseClient()`：envから生成し、nullを返さない（生成できない場合は明確なエラー/ログ）

## 実装要件（Must）
1) `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` が **両方ある** → Supabase優先  
2) localStorageに `mock` が残っていても **Supabase configがあるならSupabase優先**  
3) mock fallback は **Supabase configが無い場合のみ**  
4) 判定は **単一関数**（例：`src/modules/app/dataMode.ts`）に集約  
5) 既存の“強制mock”が存在するなら、そこも **単一のキー/単一の関数**に統合（散在禁止）

## 手順（詳細）
### 1-1. 現状特定（必須）
- `rg` で以下を探索し、判定・初期化・fallbackの位置を洗い出す  
  - `DataMode`, `mock`, `localStorage`, `invitedUsers`, `getCurrentUser`, `mockDatabase`, `supabase`, `VITE_SUPABASE`
- “どこでモードを決めているか” “どこでmockへ落ちるか” を **一覧化**（Step1レポートに入れる）

### 1-2. 判定の一本化
- 新規 or 既存に統合して、DataModeの正本を作る
- 推奨構成（例。実際の構造に合わせて調整）：
  - `src/modules/app/dataMode.ts`
    - `export type DataMode = 'supabase' | 'mock'`
    - `export const hasSupabaseConfig = () => boolean`
    - `export const resolveDataMode = () => DataMode`
    - `export const getDataMode = () => DataMode`（必要ならmemoize）
- localStorageのキーは “1つだけ” に固定（存在する場合のみ）
  - 例：`palss.dataMode.override = 'mock'` のように  
  ※ただし override が無くても Supabase config があれば supabase に落ちるのが基本

### 1-3. supabase初期化の一本化
- `supabase.ts`（または同等）で env を読むように統一
- 生成可否が曖昧にならないようにする（null/undefined返却の散在を禁止）
- Supabase config が無い場合は “生成しない” ではなく、上位ロジックで mock を選ぶ（責務分離）

### 1-4. 参照元の置換
- DataModeを見ている箇所をすべて `getDataMode()` に寄せる
- “envチェックを直接している箇所” “localStorageを直接見ている箇所” を減らす（最終的にゼロを目指す）

## 検証（必須）
- **Case A：Supabase configあり**
  - 起動して必ず supabase が選ばれる（mockへ落ちない）
  - localStorageに古い `mock` が残っていても supabase が選ばれる
- **Case B：Supabase configなし**
  - mockで従来通り動く
- TypeScript buildが通る

## Done条件（合格判定）
- Supabase configあり：supabase clientが確実に初期化され、モードがsupabaseになる
- 判定ロジックが散在していない（正本関数に集約された）

---

# Step 2 — LoginModalのinvitedUsers（固定招待）をSupabaseモードで無効化
## 目的
- Supabaseユーザーが **“招待されていません”** で弾かれて止まる問題を根絶する
- mockモードでは従来挙動（固定招待チェック）を維持する

## 実装要件（Must）
1) Supabaseモード：invitedUsersチェックをスキップし、email/password認証へ進む  
2) mockモード：invitedUsersが無いメールは従来通り弾く  
3) モード判定は Step1 の **単一関数**を利用（if分岐の散在禁止）  
4) UI/UX不変（文言・画面遷移は変えず、条件分岐のみ変える）

## 手順（詳細）
### 2-1. 該当箇所特定
- `LoginModal.tsx`（またはログインUI）で `invitedUsers` を検索し、
  - どのタイミングで弾くか
  - どのエラーメッセージが出るか
  を把握

### 2-2. 分岐の置換
- `getDataMode()` または `isSupabaseMode()` を使い、以下に統一：
  - Supabase：招待チェックなし（Authの結果が正）
  - mock：招待チェックあり（従来通り）

### 2-3. “招待”の概念をmock専用へ封じる
- Supabaseモードで invitedUsers が参照されないようにする
- ただし削除は不要（mock互換維持）

## 検証（必須）
- Supabaseモード：invitedUsersに無いメールでもログイン試行まで進む
- mockモード：invitedUsersに無いメールは弾かれる
- buildが通る

## Done条件
- Supabaseユーザーが招待チェックで止まらない
- mock挙動が壊れていない

---

# Step 3 — App認証状態をSupabase session起点にし、members.roleを正本にする
## 目的
- Supabaseログイン後も `isLoggedIn` / `role` が立たない問題を解消する
- Supabaseモードでは `getCurrentUser/mockDatabase` を正本にしない
- role取得の正本を **members.role** に固定する（users/profiles混在の入口を閉じる）

## 実装要件（Must）
1) Supabaseモード：
   - `supabase.auth.getSession()` で初期復元
   - `supabase.auth.onAuthStateChange` でログイン/ログアウトを追従
   - `user.id` → `members` から `role` を取得し stateへ反映
2) mockモード：
   - 既存の `getCurrentUser/mockDatabase` 復元を維持
3) users/profiles/members混在があっても、少なくとも **認証/roleの起点はmembers** に固定する
4) UI/UX不変（内部状態の作り方だけ差し替える）

## 手順（詳細）
### 3-1. 認証復元の現状把握
- `App.tsx` / `AuthProvider` / `useAuth` などを探索し、
  - `getCurrentUser` を起点にしている箇所
  - `mockDatabase` を参照する箇所
  - ルートガードで role を決めている箇所
  を列挙する

### 3-2. Supabaseモードの認証フロー確立
- 可能なら `useAuth()` などに集約（ただし大改造しない）
- 最小要件：
  - 起動時に session を復元し、ログイン済みなら user.id を確定
  - roleは members から引く（単一関数化推奨：`fetchMemberRole(userId)`）

### 3-3. members role取得の設計（最小）
- 取得関数を1箇所に作り、他が直接 members を叩かないようにする
- membersが見つからないケースは「原因特定できるログ」を出す（UIは変えない）
  - 例：`console.warn('[AUTH] member not found for user', userId)`

### 3-4. mockモードの互換
- mockモードだけ従来の復元に分岐
- Supabaseモードでは mock復元が走らないようにする（混在禁止）

## 検証（必須）
- Supabase：ログイン → roleがmembersから取得 → リロードしても維持 → ログアウトでstateが消える
- mock：従来通りログイン/復元できる
- buildが通る

## Done条件
- Supabaseモードの認証状態がmockに依存しない
- roleがmembers正本で確定する

---

# Step 4 — LandingPage等の“常時mock初期化/開発UI”をmockモードのみに限定
## 目的
- Supabaseで動かしたいのに、Landing/初期化側が常時mock処理を走らせ混乱する問題を解消する

## 実装要件（Must）
1) mock初期化・開発用ロール切替UIは **mockモードの時だけ**
2) Supabaseモードでは **一切実行されない**
3) UI/UX不変（表示条件・実行条件の修正のみ）

## 手順（詳細）
### 4-1. 該当箇所の洗い出し
- `LandingPage` / `Home` / `Init` などで、
  - mock初期化（seed、ローカル投入、初期データ生成）
  - 開発用UI（role切替、デバッグパネル）
  を探索

### 4-2. 実行条件の整理
- Step1の DataMode判定を使い、mockモードのみ実行に変更
- Supabaseモードでは副作用が走らないようにする（useEffectの条件分岐に注意）

## 検証（必須）
- Supabaseモード：mock初期化が走らない（console/logや挙動で確認）
- mockモード：従来通り
- buildが通る

## Done条件
- Supabaseモードでmock系処理が一切走らない

---

# Step 5 — members正本への統一（混在根絶）＋最小ドキュメント化
## 目的
- users/profiles/members混在を解消し、**membersを正本として固定**する
- 同じ詰まりを再発させないための最小docを残す（コードベースのSSOT）

## 実装要件（Must）
1) Supabaseモードにおける role/プロフィール参照は **membersに統一**
2) profiles/users参照が残るなら “互換層1箇所に封じる”  
   （= あちこちで参照しない。最終的に置換できるようにする）
3) 最小docを追加（例：`docs/architecture/AUTH_SUPABASE_ROLE_SSOT.md`）
   - Supabase configがある時のDataMode優先順位
   - invitedUsersはmock専用
   - Supabase session → members.role が正本
   - Landingのmock初期化はmock時のみ
4) UI/UX不変

## 手順（詳細）
### 5-1. 混在箇所の列挙
- `rg -n "profiles|users|members"` 等で参照箇所を列挙し、
  - 認証/ロール決定に関わる箇所
  - 画面表示だけの箇所
  を分類して優先度を付ける（認証/ガードが最優先）

### 5-2. “正本参照”の入口を1つに
- role取得・member取得の関数を “唯一の入口” にする  
  例：`src/modules/auth/memberRepository.ts`
  - `getMemberRole(userId)`
  - `getCurrentMember()`
- 既存があればそこへ統合する

### 5-3. docs追加
- 1ファイルだけ追加し、未来の手戻りを止める
- 文章は短くて良いが、以下は必ず書く：
  - DataMode判定の正本ファイル
  - Supabase優先ルール
  - invitedUsersはmock専用
  - session→members.roleが正本

## 検証（必須）
- Supabase：ログイン→role復元→ページ遷移→リロード保持
- mock：従来通り
- `users/profiles` 参照が認証/ガード系から消えている（or 1箇所に封じられている）
- buildが通る

## Done条件（最終合格）
- Supabase configがある限り、mockに落ちない
- Supabaseユーザーが招待チェックで止まらない
- 認証状態がSupabase session 起点で復元される
- roleはmembers正本で確定する
- Supabaseモードでmock初期化が走らない
- 混在参照が解消/封じ込めされ、docsが残っている

---

## 最終E2Eチェック（全Step完了後）
- [ ] Supabase configあり：ログイン→role反映→リロード保持→ログアウト→クリア
- [ ] Supabase configあり：localStorageに古いmock値があってもSupabaseになる
- [ ] Supabase configなし：mockとして従来通り動く
- [ ] invitedUsersはSupabaseモードで一切ブロックしない
- [ ] Landing/初期化でmock処理がSupabaseモードで走らない
- [ ] 修正レポート＋差分がStepごとに残っている
