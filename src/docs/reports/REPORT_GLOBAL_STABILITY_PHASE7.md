# REPORT — GLOBAL_STABILITY Phase7

## 目的
- SSOT準拠の運用ルールを明文化し、再発防止の簡易チェックを用意する。
- GLOBAL_STABILITY report を最新状態に更新する。

## 原因（観測した事実）
- ルールが文書化されていないため混線が再発しやすい。
- レポートが現状と一致していなかった。

## 修正内容（ファイル別）
- `src/docs/ssot/runtime/SSOT_RUNTIME_RULES.md`
  - SSOT運用ルールと簡易チェック（rg）を追加。
- `src/docs/reports/global_stability_report.md`
  - Phase0〜7の実装状況に合わせて更新。

## SSOT準拠チェック（正本・変換・キャッシュ）
- Supabase正本/Normalizer/Incremental Pull/members解決の規約を明文化。

## 検証手順と結果
- 手順: `docs/ssot/runtime/SSOT_RUNTIME_RULES.md` のrgコマンドを実行し、危険箇所の棚卸しを行う。
- 結果: 未実行（手順のみ提示）。

## リスクとロールバック
- リスク: ルール追加により運用負荷が上がる。
- ロールバック: 追加ドキュメントとreport更新を戻す。

## 次フェーズ
- なし（Phase0〜7完了）

---

## git diff

```diff
```

## 触ったファイル一覧
- `src/docs/ssot/runtime/SSOT_RUNTIME_RULES.md`
- `src/docs/reports/global_stability_report.md`
