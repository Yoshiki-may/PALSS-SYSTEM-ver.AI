# SSOT Runtime Rules

目的: 白画面を防止し、SSOT準拠のデータ配線を維持する。

## 正本と変換
- 正本はSupabase。UIは必ず正規化（Normalizer）を経由する。
- LocalStorageはキャッシュ。壊れても再生成できる前提で扱う。

## Incremental Pull規約
- 初回はFull Pull（since未設定/不正はFull Pull）。
- 差分条件は `gte` を使い同値取りこぼしを防止。
- lastPulledAtは「取得したデータの最大updated_at」を保存。now保存は禁止。

## members解決規約
- auth.session → members(role/org) を単一フローで解決。
- members未解決はフェイルセーフ表示（クラッシュ禁止）。

## UI直参照禁止
- `substring` などの直参照は禁止。必ず存在チェックか正規化済みデータのみ使用。
- `localStorage.getItem` の直参照は最小化し、storage utilを利用する。
- snake_case直参照禁止（normalizeでcamelCaseへ統一）。

## 簡易チェック（rg）
```bash
rg -n \"substring\\(\" src
rg -n \"localStorage\\.getItem\\(\" src
rg -n \"_[a-z]+\" src | rg -n \"created_at|updated_at|org_id|client_id|auth_uid\"
```
