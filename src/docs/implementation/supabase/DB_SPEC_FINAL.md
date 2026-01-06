# DB Spec Final — SSOT Gate（AI Portal含む）
Last updated: 2025-12-31

目的: Supabase DBの正本仕様を固定し、運用・検証・拡張の基準点を明文化する。

---

## 目次
1. 対象スキーマ
2. テーブル定義（概要）
3. Enum定義（SSOT）
4. SSOT Gate（RLS/append-only/権限モデル）
5. AI Portal（テーブル/制約/Index/RPC）
6. Done条件

---

## 1. 対象スキーマ
- public.orgs
- public.members
- public.clients
- public.client_events
- public.client_ai_portals
- public.client_ai_submissions

---

## 2. テーブル定義（概要）

### 2.1 public.orgs
- 目的: 組織の正本
- 主キー: id
- 主な列: name, created_at, updated_at

### 2.2 public.members
- 目的: 認可SSOT + 最小プロフィールSSOT（role/org + display_name 等）
- 主キー: id
- 主な列: org_id, role, email, auth_uid, display_name, profile_completed_at, must_change_password, created_at, updated_at
- 任意/派生: name（派生/任意）
- client_id（必要に応じて）

### 2.3 public.clients
- 目的: クライアント正本
- 主キー: id
- 主な列: org_id, name, stage, sales_rep_id, direction_rep_id, linked_client_user_id, ai_url, industry, created_at, updated_at
- stage: client_stage（SSOT）

### 2.4 public.client_events（append-only）
- 目的: 監査ログ（insert-only）
- 主キー: id
- 主な列: org_id, client_id, type(enum), actor_id(nullable), payload, created_at
- event_type(text) はレガシー

### 2.5 public.client_ai_portals
- 目的: AIヒアリングURLの発行・消費管理
- 主キー: id
- 主な列:
  - issued_at（作成時刻）
  - expires_at（失効）
- token_hash (unique)
- token_plain (nullable; 未使用アクティブでは必須 / RPC経由のみ)
  - submission_count (0→1で消費)
  - max_submissions = 1（CHECK）
  - revoked_at
  - last_used_at
  - org_id / client_id (FK)

### 2.6 public.client_ai_submissions
- 目的: 回答原本（SSOT）
- 主キー: id
- 主な列:
  - created_at（提出時刻）
  - org_id / client_id / portal_id (FK)
  - respondent / payload

---

## 3. Enum定義（SSOT）
- member_role: sales / direction / editor / creator / support / client
- client_stage: lead / first-appointment-scheduled / ai-url-issued / hearing-completed / proposal-preparing / proposal-meeting-scheduled / proposed / contracted / active / paused / lost / terminated
- client_event_type: client-created / stage-changed / sales-owner-changed / direction-owner-changed / support-owner-changed / ai-url-issued / hearing-completed / proposal-ready

---

## 4. SSOT Gate（RLS/append-only/権限モデル）
- RLS: can_access_client を前提に “自org / 任命済み / support全件” を統一
- client_events: append-only（UPDATE/DELETE拒否トリガー）
- actor_id は nullable（匿名イベント対応）

---

## 5. AI Portal（定常仕様）

### 5.1 制約・ガード
- token_plain 必須（未使用アクティブのみ）
- clientごとに未使用アクティブは最大1件（partial unique）
- expires_at > now() 条件は index に使えないため、期限切れはRPCでrevoke

### 5.2 RPC
- rpc_issue_ai_portal
  - extensions.gen_random_bytes / digest 明示
  - token_plain 保存
  - ai-url-issued を append
  - clients.stage=ai-url-issued
- rpc_reissue_ai_portal
  - 旧portal revoke → 新規発行
  - ai-url-issued append
- rpc_get_active_ai_portal
  - token_plain, issued_at, expires_at, submission_count, revoked_at を返す（配列返却）

### 5.3 Edge Function
- ai-hearing-submit（Verify JWT OFF / token認可）
- portal消費（submission_count=1）
- client_ai_submissions へ保存（payload v1）
- hearing-completed + stage-changed を append
- clients.stage=hearing-completed

---

## 6. Done条件
- token_plain NULL のアクティブportalが存在しない
- clientごとに未使用アクティブportalは1件以下
- hearing-completed 到着で clients.stage が更新される
- Sales UI が「発行済みURL」「期限」「再発行」「ヒアリング済み」を反映
