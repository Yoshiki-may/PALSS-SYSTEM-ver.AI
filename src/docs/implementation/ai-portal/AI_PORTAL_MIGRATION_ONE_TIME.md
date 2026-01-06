# AI Portal One-time Migration (ARCHIVE)
Last updated: 2025-12-31

このドキュメントは一度だけ実行した移行手順の保管用。定常運用では使用しない。

---

## 移行方針（当時）
- token_plain が NULL の portal は revoked 済み
- ai-url-issued の全clientが「未使用・未失効・未revoke・token_plainあり」のアクティブportalを持つ状態へ整合

---

## 実行済み手順（参考）
1) token_plain が NULL かつ revoked_at is null の portal を revoke
2) ai-url-issued が存在する client に対して system 再発行

---

## 注意
- この手順は **ワンタイム**。再実行しないこと。
