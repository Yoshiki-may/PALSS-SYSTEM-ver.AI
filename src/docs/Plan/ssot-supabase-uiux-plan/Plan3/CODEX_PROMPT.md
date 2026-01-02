# CODEX_PROMPT.md — 配線検証から全部解決まで“一気に通す”俯瞰プロンプト（短め）
あなたは現状分析〜リファクタリングのプロです。`WIRING_PLAN.md` に従い、**Phase 0→1→2→3→4→5** を順番通りに実装し、Supabase配線の混線を根絶してください。  
目的は「Supabase configがあるなら必ずSupabase」「クライアント追加が一覧で消えない」「ログアウト/ロール切替で白画面にならない」を同時に達成することです。

## 絶対条件
- UI/UX不変（見た目・導線・文言は原則維持）
- Figma由来データ参照禁止
- mock運用は維持（config無しの時だけmock）
- Supabase運用時のrole正本は `members`
- 各Phaseごとに必ず **修正レポート＋git diff＋検証結果＋触ったファイル一覧** を出す（省略禁止）

## 実行内容（要約）
1) Phase0: `VITE_WIRING_TRACE=1` で有効化できる“配線トレーサ（consoleログ）”を追加し、DataMode／Supabase client／Auth復元／Clients一覧取得／Client作成／logout遷移をログで可視化する  
2) Phase1: DataMode判定とSupabase初期化を“唯一の入口”に集約し、Supabase configがある限りmockへ落ちないようにする（localStorage残骸mockでもSupabase優先）  
3) Phase2: SupabaseモードではLoginModalのinvitedUsersチェックを無効化し、Appの認証状態をSupabase session起点に修正、`members.role` を取得してstateへ反映する  
4) Phase3: Clientsの「作成（書き込み）」と「一覧/詳細（読み込み）」を同一Repository/QueryServiceに統合し、作成後に一覧が必ず更新され“戻ると消える”を根絶する（必要ならsnake→camel等のdomain変換を導入）  
5) Phase4: ログアウト/ロール切替で白画面になる例外原因をトレースログで特定し、logout処理・stateクリア・nullガード・遷移先決定を修正してClear Site Data不要にする  
6) Phase5: users/profiles/members混在を封じ、最小docs（正本/配線/ルール）を追加して再発防止する

## 検証（各Phaseで）
- Supabase configあり：ログイン→role→クライアント追加→一覧に残る→詳細復元→リロード保持→ログアウト→別ロール→繰り返し（白画面なし）
- Supabase configなし：mockが従来通り動く
- WIRING_TRACEログで「どのルートを通ったか」が一貫している

以上を満たす形で、`WIRING_PLAN.md` のPhase0〜5を **一度に** 実装してください。
