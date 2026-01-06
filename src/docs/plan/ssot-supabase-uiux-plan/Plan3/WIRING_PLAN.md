# WIRING_PLAN.md — Supabase配線検証から“全部解決”までの実行プラン（Codex用）
Date: 2025-12-31  
Target: PALSS SYSTEM（React + Vite）  
Goal: **Supabase config が存在するなら必ず Supabase を正として動く**／mockとの混線を根絶／「追加したのに一覧で消える」「ログアウト後に白画面」などの“配線由来バグ”を一掃する。  
Non-goal: UI/UX刷新、Figma由来データの参照、画面導線変更（UI/UXは不変）

---

## 0. 最重要の前提（絶対遵守）
- **UI/UXは変更しない**（見た目・導線・文言は原則維持。必要でも最小限）
- **Figma由来データは参照しない**（このプランはコードとSupabase配線の整合のみ）
- **mock運用は維持**（Supabase configが無い環境では従来通りmockで動く）
- Supabase運用時の **role / プロフィール正本は `members`**（users/profiles/members混在は解消 or 互換層1箇所に封じる）
- すべての修正は “入口を一本化” し、分岐や例外を散らさない
- 実装はフェーズ分割し、各フェーズごとに必ず
  - 修正レポート（目的／変更点／影響範囲／検証／リスク）
  - `git diff`
  - 触ったファイル一覧  
  を出す（これがDone条件）

---

## 1. 配線検証の設計（まず“どこが切れてるか”を30分で断定する）
文字起こしの状況から、原因候補はA/B/Cに分類できる。  
**この分類を“コード上の配線検証”として確定**し、その後の修正順を固定する。

### 1.1 症状（文字起こしから確定）
- 追加直後は画面に反映される
- 一覧（見込み案件）に戻ると消える
- URL/戻る操作で想定外画面へ飛ぶ
- ログアウト→別ロールログインで白画面 → キャッシュクリアで復帰

### 1.2 最も筋が通る原因（前提）
- **書き込み（追加直後の表示）と読み込み（一覧復元）が別ルート**
- 追加直後は **一時state（楽観表示）**で見えているだけ
- 一覧に戻ると一覧側が **別データソース（mock/localStorage/別Query/別マッピング/別RLS条件）**で再構築し、追加分が入らず消える

### 1.3 断定チェック（A/B/C）— “配線検証”の合格条件
> CodexはブラウザDevToolsを直接見れない前提のため、**アプリ内に軽量の配線トレーサ**を入れて、ログで断定できる形にする（UI/UXは変えない／consoleログのみ）

- A: 一覧がまだmock/localStorageルート → **一覧取得がSupabaseを叩いていない**
- B: Supabaseを叩いてるがマッピング/フィルタ不一致 → **取得はできてるのにUI条件で落ちる**
- C: RLS/org_id/roleでSELECTが見えない → **取得が401/403/0件になる**

---

## 2. フェーズ構成（配線検証→修正→再検証）
このプランは **Phase 0〜Phase 5** で進める。  
「必ず直る」ために、直す前に必ず“配線検証”を通す。

---

# Phase 0 — 配線トレーサ実装（最優先：原因断定用の計測）
## 目的
- mock/supabase/ローカル復元/招待チェックなどの混線を **ログで可視化**し、A/B/Cを断定する

## 実装方針（UI不変）
- `VITE_WIRING_TRACE=1` がある時だけconsoleに出す
- “どのデータソースを使ったか” “どの関数経由か” “取得件数/エラー” を出す
- ログ出力は必ず1箇所のユーティリティ経由（散らさない）

## 実装タスク
1) `src/modules/debug/wiringTrace.ts`（例）を追加
   - `trace(event: string, payload?: object)` を用意
   - `enabled = import.meta.env.VITE_WIRING_TRACE === '1'`
2) 重要ポイントにトレースを仕込む（最低限）
   - DataMode決定（mock/supabase）
   - Supabase client生成可否
   - Auth復元（session有無）
   - Clients一覧取得（source / query / 件数 / エラー）
   - Client作成（source / payload / 返却row / エラー）
   - route遷移（ログアウト後の遷移先、白画面直前のstate）

## Phase 0 Done条件
- 起動ログだけで「DataModeが何か」「Supabase clientが有効か」が分かる
- “一覧取得”と“作成”がどのソースを使ったかが分かる

---

# Phase 1 — DataMode + Supabase初期化を“唯一の入口”に固定（混線根絶の土台）
## 目的
- Supabase configがあるなら必ずSupabaseに落とす（localStorage残骸でmockに落ちない）
- 判定を1箇所に集約し、参照散在を消す

## 実装要件
- `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` が **両方ある** → Supabase優先
- localStorageに `mock` が残っていても **Supabase configがあるならSupabase優先**
- mock fallbackは **config無しの時のみ**
- 既存の“強制mock”がある場合も、**唯一のキー＋唯一の判定関数**へ統合

## 具体タスク
1) `resolveDataMode()` / `hasSupabaseConfig()` を作り、全体がここだけを見る
2) `supabase.ts`（等）で env を読んでclient生成を統一（null散在を禁止）
3) DataMode参照元を置換（直にlocalStorage/envを見る箇所を削る）

## 検証（WIRING_TRACEログで確認）
- configあり：DataMode=supabase、supabase client=ready
- configなし：DataMode=mock

---

# Phase 2 — Auth配線を一本化（invitedUsers停止／Appがsession起点へ）
## 目的
- Supabaseユーザーが invitedUsersで弾かれない
- Appのログイン状態がmock復元ではなく **Supabase session起点**になる
- roleは `members.role` を正本として取得

## 具体タスク
1) LoginModal等
   - Supabaseモードでは invitedUsersチェックをスキップ
   - mockモードでは従来通り
2) App.tsx（またはAuthProvider）
   - Supabaseモード：`supabase.auth.getSession()` で初期復元
   - `onAuthStateChange` で追従
   - `user.id` → `members.role` を取得して stateへ反映
   - mockモード：既存復元維持
3) users/profiles/members混在があれば “role決定”だけでもmembersに固定（入口を閉じる）

## 検証
- Supabaseログイン→role反映→リロード保持→ログアウトでクリア
- invitedUsersがSupabaseでブロックしない

---

# Phase 3 — Clientsの“書き込み/読み込み”を同一ルートに統合（消える問題の本丸）
## 目的
- 追加直後に見えて、一覧に戻ると消える現象を根絶
- 追加/一覧/詳細が **同じSSOT（Supabase）**から復元される状態にする

## ここで断定したい（A/B/C）
- Phase0のトレースログで判定する：
  - A：一覧取得がmock → 一覧側をSupabaseへ切替
  - B：一覧取得はSupabaseだがフィルタ/マッピング不一致 → domain変換を導入し統一
  - C：一覧取得が401/403/0件 → org_id/role/RLS条件を確認し、クエリ/role解決を修正

## 統合方針（UI不変）
- “一覧”が見る正本と、“追加”が書き込む正本を **1つのRepository/QueryService** に統一
- 作成後は必ず
  - (a) キャッシュinvalidateして再取得  
  または
  - (b) insert戻り値をstoreに反映  
  を行い、一覧側の正本に入れる（どちらか必須）

## 実装タスク（最小の設計でOK）
1) Clientsのデータアクセス入口を1つにする
   - `ClientsRepository`（例）
     - `listLeads()`（見込み案件一覧）
     - `createClient()`（追加）
     - `getById()`（詳細）
   - 内部で `getDataMode()` により mock/supabaseを切替（ただしSupabase優先のルールはPhase1で固定済み）
2) Domain変換を導入（B対策）
   - Supabase row → UIが期待するdomainへ変換
   - snake_case → camelCase
   - status/stage等の命名揺れを1関数に集約
3) 一覧側のフィルタは domainに対してのみ行う
4) 追加後に一覧を必ず更新
   - Queryキャッシュを使っているならinvalidate
   - storeなら一覧配列へ反映（insert戻り値を利用）
5) “一覧に戻る時に消える”の再現が止まるまでログで確認

## 検証
- create → 直後表示OK
- 一覧へ戻る → 追加分が残る
- リロード → 追加分が残る（SSOT復元）
- URL直叩き（/clients/:id 等）→ 詳細が復元できる

---

# Phase 4 — 白画面（ログアウト/ロール切替）の根絶（キャッシュクリア依存を消す）
## 目的
- ログアウト→別ロールログインで白画面になる問題を根絶（Clear Site Dataを不要にする）

## 主要仮説（文字起こしから一番自然）
- localStorage/session/route state の整合崩れで例外 → 画面が落ちる
- “キャッシュクリアで直る”＝永続ストレージの残骸がクラッシュトリガー

## 実装タスク
1) 白画面時の “最初の例外” を確実に捕まえる
   - ErrorBoundaryを追加するのではなく（UI影響を避ける）、まず console.error / traceで原因箇所を特定
2) ログアウト処理を見直し
   - Supabaseモード：`supabase.auth.signOut()` → stateクリア → login routeへ遷移
   - mockモード：既存クリア → login routeへ遷移
   - localStorageの “旧DataMode/旧ユーザー/旧ロール” を必要最小限だけクリア
3) 画面側で `currentUser` null を許容しないコードがあればガード（例：`currentUser.role`直参照など）
4) ルーティングの“古いページへ飛ぶ”があるなら、遷移先決定ロジックをDataMode/roleと整合させる（Figma参照禁止、今のコード上のルートだけ整える）

## 検証
- sales→logout→support→logout→sales を繰り返しても白画面にならない
- Clear Site Data無しで再現しない

---

# Phase 5 — 混在参照の封じ込め + 最小docs（再発防止）
## 目的
- users/profiles/members混在の再発を止める
- “どこが正本か”をdoc化して今後の迷子を止める

## 実装タスク
1) 認証/ガード/role決定に関与する参照をmembersへ統一（または互換層1箇所へ封じる）
2) docs追加（短くてOK）
   - `docs/audit/WIRING_SSOT_GUIDE.md`（例）
     - DataMode優先順位（Supabase config > override > mock）
     - invitedUsersはmock専用
     - Supabase session → members.role が正本
     - clientsはRepository/QueryService経由（一覧/追加/詳細の正本統一）
     - logoutの正しい順序

## 最終E2Eチェック（全Phase完了後）
- Supabase configあり：ログイン→role→クライアント追加→一覧に残る→詳細復元→リロード保持→ログアウト→別ロール→繰り返し
- Supabase configなし：mockが従来通り動く
- Clear Site Dataに頼らない
- WIRING_TRACEログが示すルートが一貫している（混線が無い）

---

## 付録：Codexが必ず出すべき成果物フォーマット（各Phase）
- `REPORT — Phase N`（目的/変更点/影響/検証/リスク/次）
- `git diff`（省略禁止）
- 触ったファイル一覧
- WIRING_TRACEログの要点（どのルートを通ったか）
