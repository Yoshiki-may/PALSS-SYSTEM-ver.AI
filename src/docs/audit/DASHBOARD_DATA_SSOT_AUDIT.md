# DASHBOARD_DATA_SSOT_AUDIT

対象: `src/**`（コードのみ、改変なし）

## (1) Executive Summary

### 結論（1ページで分かる）
- 現状のダッシュボード表示データは **LocalStorageを主参照** し、Supabaseは「書き込み or 自動取り込み（autoPull）でLSに反映」構成。Supabaseに書いた直後でも、LS同期が間に合わないと表示が古い/欠損する可能性がある。根拠: `src/utils/clientData.ts`（`getAllClients/getAllTasks/getAllApprovals/getAllContent` が storage 参照）、`src/utils/autoPull.ts`（Supabase→LocalStorage取り込み）。
- auth/sessionはSupabase由来だが、ダッシュボードの currentUser は LocalStorage（`STORAGE_KEYS.CURRENT_USER`）＋ mock fallback で決まるため、**Supabase session と UI表示のユーザー文脈が分離** する可能性がある。根拠: `src/utils/auth.ts`（Supabase session）、`src/core/application/auth/getCurrentUserContext.ts`（localStorage優先・mock fallback）。
- client_events は SupabaseRepository でも LocalStorage 実装が使われるため、**Supabaseモードでも events はLS正本** になっている。根拠: `src/repositories/SupabaseRepository.ts`（`clientEvents = new MockClientEventRepository()`）、`src/repositories/MockClientEventRepository.ts`（LocalStorage実装の再export）。
- 方向担当・support担当のアサイン更新は UI → Usecase → LocalStorage Repository で完結し、**Supabaseへの書き込み経路が未接続**。根拠: `src/components/ClientAssignment.tsx`（usecase呼び出し）、`src/core/modules/clients/adapters/controllers/useClientUsecases.ts`（DI container）、`src/core/main/di/container.ts`（LocalStorage repo固定）。
- editor/creator の担当（editor_rep_id / creator_rep_id）は SSOTドキュメントで要求されるが、**コード側に実装参照が無い**（検索結果はドキュメントのみ）。根拠: `src/docs/architecture/rolessot/dashrolessot.md`。

### 事故の再現条件（role別）
- Sales: Supabaseで client 作成後、autoPull未完了の状態で SalesBoard を開くと、LSに反映されず一覧/アラートが欠落する可能性。根拠: `src/utils/clientData.ts`（`addClient`でLSへ保存）、`src/utils/autoPull.ts`（LS更新）、`src/components/SalesBoard.tsx`（`getAllClients`参照）。
- Direction: currentUser が LocalStorage/Mock 由来のため、Supabaseの session user と異なるユーザーで可視範囲が決まる可能性。根拠: `src/components/direction-board/DirectionDashboard.tsx`（`getCurrentUser` from mockDatabase）、`src/core/application/query/DashboardQueryService.ts`（OwnershipPolicyに従う）。
- Support: `loadDashboardQueryInput` 経由で data 取得するが、読み取り元は `utils/*` の LocalStorage で、Supabaseの最新状態とは別の可能性。根拠: `src/core/application/query/loadDashboardQueryInput.ts`（`getAll*` utils 呼び出し）。
- Editor/Creator: ダッシュボードは静的配列で構成され、DB/LS/Mockのどれにも接続されていないため、実運用データが表示されない。根拠: `src/components/editor-board/EditorDashboardView.tsx`、`src/components/creator-board/CreatorDashboardView.tsx`。
- Client: currentUserのlinkedClientIdがLocalStorage依存のため、Supabaseのmembers.client_idと一致しない場合にクライアント可視範囲がズレる可能性。根拠: `src/utils/userProfile.ts`（members取得・localStorage同期）、`src/core/application/auth/getCurrentUserContext.ts`。

### P0（今すぐ直すべき混線ポイント）Top 5
1) **Supabaseモードでも client_events が LocalStorage正本**（DBと二重正本）: `src/repositories/SupabaseRepository.ts`, `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts`。
2) **currentUser のSSOTがLocalStorage/Mockに固定**（Supabase sessionと乖離）: `src/core/application/auth/getCurrentUserContext.ts`, `src/utils/userProfile.ts`。
3) **担当者アサイン更新がSupabaseに書かれない**（LSのみ更新）: `src/components/ClientAssignment.tsx`, `src/core/main/di/container.ts`, `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts`。
4) **読み取りSSOTがLocalStorageで、Supabaseは“取り込み元”**（autoPull依存）: `src/utils/clientData.ts`, `src/utils/autoPull.ts`。
5) **editor/creator担当のSSOT経路が未実装**（仕様はあるが書き込み/参照が存在しない）: `src/docs/architecture/rolessot/dashrolessot.md`。

## (2) Dashboard × Data Map

### Sales Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| SalesBoard Alerts | clients / approvals / tasks / events | (なし) | `src/components/SalesBoard.tsx` → `getAllClients/getAllApprovals/getAllTasks`（`src/utils/clientData.ts`）＋ `getClientEvents`（`src/core/application/query/getClientEvents.ts` → LS） |
| KPISnapshot / Pipeline / WeeklyActions | clients / contracts / tasks | (UI側は集計のみ) | KPI系は `executeDashboardQuery` 経由（`src/core/application/query/DashboardQueryService.ts`）だが、入力は `utils/*` 経由のLocalStorage（`src/utils/clientData.ts`, `src/utils/contractData.ts`） |

### Direction Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| DirectionDashboard KPI/Alerts | clients / approvals / tasks / events | (なし) | `src/components/direction-board/DirectionDashboard.tsx` → `getAllClients/getAllApprovals/getAllTasks`（`src/utils/clientData.ts`）＋ `getClientEvents`（`src/core/application/query/getClientEvents.ts`） |
| Approvals/Tasks 周辺カード | approvals / tasks | approvals/tasks更新 | 読み取り: `src/components/direction-board/ApprovalsCard.tsx` / `DirectionTasks.tsx` で LocalStorage監視。書き込み: `src/utils/clientData.ts` (`updateClientApproval` / `updateClientTask`) |

### Support Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| SupportDashboard Alerts | clients / tasks / comments / events | (なし) | `src/components/SupportDashboard.tsx` → `loadDashboardQueryInput`（`src/core/application/query/loadDashboardQueryInput.ts`）→ `utils/*` LocalStorage |

### Editor Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| EditorDashboardView | editor担当クライアント/案件 | 案件状態更新 | すべて静的配列（DB/LS接続なし）: `src/components/editor-board/EditorDashboardView.tsx` |
| EditorWorkspace | 案件/素材/版管理 | 版アップロード/レビュー依頼 | すべて静的配列: `src/components/editor-board/EditorWorkspace.tsx` |

### Creator Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| CreatorDashboardView | creator担当クライアント/案件 | 案件状態更新 | すべて静的配列: `src/components/creator-board/CreatorDashboardView.tsx` |
| CreatorMyProjects | 案件一覧/撮影予定 | ステータス更新 | すべて静的配列: `src/components/creator-board/CreatorMyProjects.tsx` |

### Client Dashboard
| 画面/機能 | 表示するべきデータ | 更新するべきデータ | 現在参照している実装 |
| --- | --- | --- | --- |
| ClientDashboard Alerts | clients / approvals / content / events | (なし) | `src/components/ClientDashboard.tsx` → `loadDashboardQueryInput`（`src/core/application/query/loadDashboardQueryInput.ts`）→ LocalStorage |

## (3) SSOT判定（正本/派生/禁止）

### SSOT（正本）
| カテゴリ | 正本 | 根拠コード |
| --- | --- | --- |
| Auth Session | Supabase Auth session | `src/utils/auth.ts`（`initializeAuthListener`, `getCurrentSession`） |
| Member profile / role / org_id | Supabase `members` | `src/utils/userProfile.ts`（`getUserProfileByAuthUid`） |
| Clients | Supabase `clients`（理想） | `src/repositories/SupabaseRepository.ts`（`SupabaseClientRepository`） |
| Tasks/Approvals/Comments/Contracts/Notifications | Supabase各テーブル（理想） | `src/repositories/SupabaseRepository.ts`（各Repository） |

### Derived（派生/キャッシュ）
| カテゴリ | 派生ストア | 根拠コード |
| --- | --- | --- |
| Clients/Tasks/Approvals/Comments/Contracts/Notifications の読み取り | LocalStorage cache | `src/utils/clientData.ts`, `src/utils/commentData.ts`, `src/utils/contractData.ts`（`getAll*`） |
| Supabase → LocalStorage 自動取り込み | autoPull | `src/utils/autoPull.ts`（`pullClients/pullTasks/...`） |
| Dashboard layout / UI state | LocalStorage UI keys | `src/core/infrastructure/persistence/localStorage/uiStorageKeys.ts` / `src/utils/dashboardLayout.ts` |

### Forbidden in Supabase mode（禁止）
| カテゴリ | 禁止理由 | 根拠コード |
| --- | --- | --- |
| mockDatabase current_user / team members | Supabase sessionと乖離しうる | `src/utils/mockDatabase.ts`, `src/core/application/auth/getCurrentUserContext.ts` |
| palss_client_reps / palss_client_pipeline_stage | DBに未反映で正本化しやすい | `src/utils/clientData.ts`（`updateClientReps`, `updateClientPipelineStage`） |
| LocalStorage ClientEvents | Supabaseでも events がLS正本のため混線 | `src/core/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts`, `src/repositories/SupabaseRepository.ts` |

## (4) Write Path Audit（書き込み経路の棚卸し）

**凡例**: **P0 (RED)** = DBに書かれない/LSだけ更新の箇所

| 操作 | 期待SSOT | 現在の書き込み経路 | P0判定 | 根拠コード |
| --- | --- | --- | --- | --- |
| create client | Supabase `clients` + client_events | Supabase insert → LS cache更新（成功時） |  | `src/utils/clientData.ts`（`addClient`） |
| assign sales/direction/support | Supabase `clients` + client_events | UI → Usecase → LocalStorage repo（Supabase未接続） | **P0 (RED)** | `src/components/ClientAssignment.tsx`, `src/core/modules/clients/adapters/controllers/useClientUsecases.ts`, `src/core/main/di/container.ts`, `src/core/infrastructure/persistence/localStorage/LocalStorageClientRepository.ts` |
| assign direction (RPC) | Supabase RPC + client_events | SupabaseRepositoryにRPC実装はあるがUsecase/DIが未使用 | **P0 (RED)** | `src/repositories/SupabaseRepository.ts`（`assignDirectionRep`）, `src/core/main/di/container.ts` |
| assign editor/creator | Supabase `clients.editor_rep_id/creator_rep_id` | 実装なし（仕様のみ） | **P0 (RED)** | `src/docs/architecture/rolessot/dashrolessot.md` |
| update pipeline stage | Supabase `clients.stage` + client_events | Supabase update + Supabase client_events insert + LS更新 |  | `src/utils/clientData.ts`（`updateClientPipelineStage`） |
| append client_events | Supabase `client_events` | Supabase insert（clientData）/ LocalStorage repo（query） | **P0 (RED)** | `src/utils/clientData.ts`（client_events insert）, `src/core/application/query/getClientEvents.ts` |
| create task | Supabase `tasks` | LS即時書き込み + repo.createTask（Supabase） + outbox |  | `src/utils/clientData.ts`（`addClientTask`）, `src/utils/outbox.ts` |
| update task | Supabase `tasks` | repo.updateTask + LS反映（失敗時もLS） |  | `src/utils/clientData.ts`（`updateClientTask`） |
| update approval | Supabase `approvals` | repo.updateApproval + LS反映（失敗時もLS） |  | `src/utils/clientData.ts`（`updateClientApproval`） |
| create comment | Supabase `comments` | repo.createComment + LS反映（失敗時LSフォールバック） |  | `src/utils/commentData.ts`（`addComment`） |
| create/update contract | Supabase `contracts` | repo.create/update + LS反映（失敗時LSフォールバック） |  | `src/utils/contractData.ts`（`addContract`, `updateContract`） |
| notifications | Supabase `notifications` | LocalStorageのみ（Repository未使用） | **P0 (RED)** | `src/utils/clientData.ts`（`addNotification`/`mark*`/`delete*`） |

## (5) Risk Register（混線リスク台帳）

| リスク | 影響 | 発生条件 | 該当箇所 | 推奨対策 |
| --- | --- | --- | --- | --- |
| client_events の正本がLS | alerts/履歴がDBと分離 | Supabaseモードで events を参照 | `src/repositories/SupabaseRepository.ts`, `src/core/application/query/getClientEvents.ts` | **P0** SupabaseClientEventRepository 実装とDI切替 |
| currentUserがLS/Mock由来 | role/visibilityが誤る | Supabase sessionとLSが不一致 | `src/core/application/auth/getCurrentUserContext.ts`, `src/utils/userProfile.ts` | **P0** currentUserをmembers+sessionで再構築 |
| 担当者アサインがDBに入らない | 役割可視範囲が崩れる | アサイン変更操作 | `src/components/ClientAssignment.tsx`, `src/core/main/di/container.ts` | **P0** DIをSupabase repoへ切替 + RPC使用 |
| NotificationsがLSのみ | 端末間で不一致 | 複数端末/ユーザー | `src/utils/clientData.ts`（通知関数） | **P0** Repository経由でSupabaseに保存 |
| autoPull依存の読み取り | DB更新後に表示が遅れる | autoPull未実行/停止 | `src/utils/autoPull.ts`, `src/utils/clientData.ts` | **P1** リアルタイム/再フェッチ導線追加 |
| editor/creator担当が未実装 | 役割ダッシュボードが実運用不可 | editor/creatorで運用 | `src/docs/architecture/rolessot/dashrolessot.md`, `src/components/editor-board/*`, `src/components/creator-board/*` | **P1** clients.editor_rep_id/creator_rep_idの実装追加 |

## (6) Next Step（改修フェーズに渡す設計）

### P0修正方針（UI変更なし、配線のみ）
- currentUser を Supabase session + members に統一し、`getCurrentUserContext` のLS/Mock依存を撤去（`src/core/application/auth/getCurrentUserContext.ts`, `src/utils/userProfile.ts`）。
- client_events のRepositoryをSupabase実装に切替し、`getClientEvents` のLocalStorage実装を廃止（`src/repositories/SupabaseRepository.ts`, `src/core/application/query/getClientEvents.ts`）。
- ClientAssignment のUsecase DIをSupabase repoに切替し、RPC/更新をDBへ反映（`src/core/main/di/container.ts`, `src/repositories/SupabaseRepository.ts`）。
- NotificationsをRepository経由のDB保存に切替（`src/utils/clientData.ts`, `src/repositories/SupabaseRepository.ts`）。
- Supabase mode時は `palss_client_reps` / `palss_client_pipeline_stage` への直接書き込みを禁止し、DB更新後にLSキャッシュ反映のみ行う（`src/utils/clientData.ts`）。

### 修正対象ファイル候補（Top 10）
1. `src/core/application/auth/getCurrentUserContext.ts`
2. `src/utils/userProfile.ts`
3. `src/repositories/SupabaseRepository.ts`
4. `src/core/application/query/getClientEvents.ts`
5. `src/core/main/di/container.ts`
6. `src/components/ClientAssignment.tsx`
7. `src/utils/clientData.ts`
8. `src/utils/autoPull.ts`
9. `src/utils/commentData.ts`
10. `src/utils/contractData.ts`
