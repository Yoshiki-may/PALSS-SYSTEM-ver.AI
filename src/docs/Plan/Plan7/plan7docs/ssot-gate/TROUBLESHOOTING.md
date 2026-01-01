# Troubleshooting（代表的な詰まりポイント）
## 42P17 infinite recursion (members policy)
- 症状: `infinite recursion detected in policy for relation "members"`
- 原因: policy qual 内で members を参照
- 対策: SECURITY DEFINER 関数（例: public.is_support()）に隔離して policy から直接参照しない

## set_config が効かない（SQL検証の罠）
- 症状: UPDATEが0行なのにエラーが出ない、RLS結果が想定と違う
- 原因: CTE内 set_config が最適化で消える
- 対策: DO $$ begin perform set_config(...); end $$; で強制実行する

## stage更新したのに見え方が変（同一SQL内参照の罠）
- 対策: UPDATE ... RETURNING か、別SQL SELECTで確定する
