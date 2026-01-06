# AI Portal Runbook（定常運用）
Last updated: 2025-12-31

目的: AIヒアリングPortalを “壊れない定常運用” として運用する。

---

## 目次
1. 発行（Sales）
2. URL再表示（Sales）
3. 再発行
4. 期限切れ/使用済み
5. Edge Function運用
6. One-time移行（ARCHIVE）

---

## 1. 発行（Sales）
1) Sales画面で発行ボタンを押す  
2) rpc_issue_ai_portal が token_plain を返す  
3) URLは `/hearing?token=...` で表示  
4) client_events に ai-url-issued が append

---

## 2. URL再表示（Sales）
- rpc_get_active_ai_portal で token_plain を取得（直SELECTは禁止）  
- 発行済みURLカードに切り替え  
- 期限は expires_at、発行時刻は issued_at で表示

---

## 3. 再発行
- rpc_reissue_ai_portal を実行  
- 旧portalは revoked_at を更新  
- 新tokenが返るので UIを更新

---

## 4. 期限切れ/使用済み
- 期限切れは reissue 時に revoke（expires_at <= now）  
- 使用済みは submission_count=1  
- UIは “ヒアリング済み” を表示（stageまたはsubmission_count）

---

## 5. Edge Function運用
- ai-hearing-submit は Verify JWT OFF（token認可）  
- 成功時に portal消費・submission保存・events append・clients.stage更新  
- CORSは CloudFront + localhost に限定推奨

---

## 6. One-time移行（ARCHIVE）
- `src/docs/implementation/ai-portal/AI_PORTAL_MIGRATION_ONE_TIME.md` を参照  
- 再実行禁止
