// Status constants (SSOT)
// Domain Layer: No dependencies
// SSOT rules:
// - Persisted contract values are kebab-case and must NOT be renamed.
// - Code must reference UPPER_SNAKE constants (no string literals).
// - Legacy values are supported ONLY via LEGACY_STAGE + normalization (not SSOT).

// ======================================
// Client Stage (SSOT - strict, kebab fixed)
// ======================================
export const CLIENT_STAGE = {
  LEAD: "lead",
  FIRST_APPOINTMENT_SCHEDULED: "first-appointment-scheduled",
  AI_URL_ISSUED: "ai-url-issued",
  HEARING_COMPLETED: "hearing-completed",
  PROPOSAL_PREPARING: "proposal-preparing",
  PROPOSAL_MEETING_SCHEDULED: "proposal-meeting-scheduled",
  PROPOSED: "proposed",
  CONTRACTED: "contracted",
  ACTIVE: "active",
  PAUSED: "paused",
  LOST: "lost",
  TERMINATED: "terminated",
} as const;

export type ClientStage = typeof CLIENT_STAGE[keyof typeof CLIENT_STAGE];

// UI labels (SSOT stage only) — keep existing wording
export const CLIENT_STAGE_LABELS: Record<ClientStage, string> = {
  [CLIENT_STAGE.LEAD]: "リード獲得",
  [CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED]: "初回アポ日確定",
  [CLIENT_STAGE.AI_URL_ISSUED]: "PALSS AI URL発行",
  [CLIENT_STAGE.HEARING_COMPLETED]: "ヒアリング完了",
  [CLIENT_STAGE.PROPOSAL_PREPARING]: "提案作成中",
  [CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED]: "提案打合せ日確定",
  [CLIENT_STAGE.PROPOSED]: "提案実施済",
  [CLIENT_STAGE.CONTRACTED]: "契約",
  [CLIENT_STAGE.ACTIVE]: "運用",
  [CLIENT_STAGE.PAUSED]: "一時停止",
  [CLIENT_STAGE.LOST]: "失注",
  [CLIENT_STAGE.TERMINATED]: "解約",
};

// ======================================
// Legacy Stage (compatibility - NOT SSOT)
// ======================================
export const LEGACY_STAGE = {
  FIRST_APPOINTMENT: "first-appointment",
  PALSS_AI: "palss-ai",
  PROPOSAL: "proposal",
  CONTRACT: "contract",
  EXPIRED: "expired",
  PENDING: "pending",
  NEGOTIATING: "negotiating",
} as const;

export type LegacyStage = typeof LEGACY_STAGE[keyof typeof LEGACY_STAGE];

export const LEGACY_STAGE_LABELS: Record<LegacyStage, string> = {
  [LEGACY_STAGE.FIRST_APPOINTMENT]: "初回アポ",
  [LEGACY_STAGE.PALSS_AI]: "PALSS AI",
  [LEGACY_STAGE.PROPOSAL]: "提案",
  [LEGACY_STAGE.CONTRACT]: "契約",
  [LEGACY_STAGE.EXPIRED]: "期限切れ",
  [LEGACY_STAGE.PENDING]: "保留中",
  [LEGACY_STAGE.NEGOTIATING]: "商談中",
};

// ======================================
// Compatibility: Contract Status (UI legacy support)
// NOTE: This is for UI/data backward compatibility ONLY.
// Do not treat CONTRACT_STATUS as SSOT.
// ======================================
export const CONTRACT_STATUS = { ...CLIENT_STAGE, ...LEGACY_STAGE } as const;
export type ContractStatus = typeof CONTRACT_STATUS[keyof typeof CONTRACT_STATUS];

// Labels for both SSOT + legacy (for UI compatibility)
export const CONTRACT_STATUS_LABELS: Record<string, string> = {
  ...CLIENT_STAGE_LABELS,
  ...LEGACY_STAGE_LABELS,
  unknown: "不明",
};

// ================================
// Label helpers
// ================================
export function getClientStageLabel(stage: string): string {
  // Prefer SSOT labels, then legacy labels
  return (
    CLIENT_STAGE_LABELS[stage as ClientStage] ??
    LEGACY_STAGE_LABELS[stage as LegacyStage] ??
    CONTRACT_STATUS_LABELS.unknown
  );
}

// Backward compatibility alias
export const getContractStatusLabel = getClientStageLabel;

// Stopgap alias (if some file calls getContractStatusLabel2)
export const getContractStatusLabel2 = getContractStatusLabel;

// ======================================
// Legacy -> SSOT normalization (explicit, with warnings)
// ======================================
const LEGACY_TO_STAGE_MAP: Partial<Record<LegacyStage, ClientStage>> = {
  [LEGACY_STAGE.FIRST_APPOINTMENT]: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
  [LEGACY_STAGE.PALSS_AI]: CLIENT_STAGE.AI_URL_ISSUED,
  [LEGACY_STAGE.PROPOSAL]: CLIENT_STAGE.PROPOSAL_PREPARING,
  [LEGACY_STAGE.CONTRACT]: CLIENT_STAGE.CONTRACTED,
  [LEGACY_STAGE.EXPIRED]: CLIENT_STAGE.TERMINATED,
  [LEGACY_STAGE.PENDING]: CLIENT_STAGE.LEAD,
  [LEGACY_STAGE.NEGOTIATING]: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED,
};

/**
 * Normalize input stage into SSOT ClientStage.
 * - SSOT values pass through
 * - legacy values map (with warnings)
 * - unknown returns null + warnings
 */
export function normalizeClientStage(input: string): {
  stage: ClientStage | null;
  warnings: string[];
} {
  if ((Object.values(CLIENT_STAGE) as string[]).includes(input)) {
    return { stage: input as ClientStage, warnings: [] };
  }
  if ((Object.values(LEGACY_STAGE) as string[]).includes(input)) {
    const mapped = LEGACY_TO_STAGE_MAP[input as LegacyStage] ?? null;
    return {
      stage: mapped,
      warnings: [`legacy-stage-detected:${input}${mapped ? `->${mapped}` : ""}`],
    };
  }
  return { stage: null, warnings: [`unknown-stage:${input}`] };
}

/**
 * Backward compatibility helper.
 * Returns mapped SSOT value if possible; otherwise returns original.
 * (Prefer normalizeClientStage for strict flows.)
 */
export function migrateOldStatus(oldStatus: string): string {
  const { stage } = normalizeClientStage(oldStatus);
  return stage ?? oldStatus;
}

// ======================================
// Client Health Status (compat / non-SSOT core)
// ======================================
export const CLIENT_HEALTH_STATUS = {
  HEALTHY: "healthy",
  APPROVAL_DELAY: "approval-delay",
  EXTRA_REQUESTS: "extra-requests",
  RECENT_DELAY: "recent-delay",
} as const;

export type ClientHealthStatus = typeof CLIENT_HEALTH_STATUS[keyof typeof CLIENT_HEALTH_STATUS];

export const CLIENT_HEALTH_STATUS_LABELS: Record<string, string> = {
  [CLIENT_HEALTH_STATUS.HEALTHY]: "順調",
  [CLIENT_HEALTH_STATUS.APPROVAL_DELAY]: "承認滞留",
  [CLIENT_HEALTH_STATUS.EXTRA_REQUESTS]: "追加要望増",
  [CLIENT_HEALTH_STATUS.RECENT_DELAY]: "直近遅延",
};

export function getClientHealthStatusLabel(status: string): string {
  return CLIENT_HEALTH_STATUS_LABELS[status] || "不明";
}

// ======================================
// Client Event Type (SSOT - kebab fixed)
// ======================================
export const CLIENT_EVENT_TYPE = {
  CLIENT_CREATED: "client-created",
  STAGE_CHANGED: "stage-changed",
  SALES_OWNER_CHANGED: "sales-owner-changed",
  DIRECTION_OWNER_CHANGED: "direction-owner-changed",
  SUPPORT_OWNER_CHANGED: "support-owner-changed", // RM-020: CP2_SCHEMA_LINKAGE
  AI_URL_ISSUED: "ai-url-issued",
  OUTBOX_PROCESSED: "outbox-processed",
  PROPOSAL_READY: "proposal-ready",
} as const;

export type ClientEventType = typeof CLIENT_EVENT_TYPE[keyof typeof CLIENT_EVENT_TYPE];

export const CLIENT_EVENT_TYPE_LABELS: Record<string, string> = {
  [CLIENT_EVENT_TYPE.CLIENT_CREATED]: "クライアント作成",
  [CLIENT_EVENT_TYPE.STAGE_CHANGED]: "ステージ変更",
  [CLIENT_EVENT_TYPE.SALES_OWNER_CHANGED]: "営業担当変更",
  [CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED]: "ディレクション担当変更",
  [CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED]: "サポート担当変更", // RM-020: CP2_SCHEMA_LINKAGE
  [CLIENT_EVENT_TYPE.AI_URL_ISSUED]: "PALSS AI URL発行",
  [CLIENT_EVENT_TYPE.OUTBOX_PROCESSED]: "アウトボックス処理完了",
  [CLIENT_EVENT_TYPE.PROPOSAL_READY]: "提案資料準備完了",
};

// ======================================
// AI Output Type (SSOT - kebab fixed)
// ======================================
export const AI_OUTPUT_TYPE = {
  PROPOSAL_DOC: "proposal-doc",
  STRATEGY: "strategy",
  CAPTION: "caption",
  ANALYSIS: "analysis",
  REPORT: "report",
} as const;

export type AIOutputType = typeof AI_OUTPUT_TYPE[keyof typeof AI_OUTPUT_TYPE];

export const AI_OUTPUT_TYPE_LABELS: Record<string, string> = {
  [AI_OUTPUT_TYPE.PROPOSAL_DOC]: "提案資料",
  [AI_OUTPUT_TYPE.STRATEGY]: "戦略",
  [AI_OUTPUT_TYPE.CAPTION]: "キャプション",
  [AI_OUTPUT_TYPE.ANALYSIS]: "分析",
  [AI_OUTPUT_TYPE.REPORT]: "レポート",
};

// Optional: UI-level subtypes (keep if current UI uses them)
export const AI_OUTPUT_SUBTYPE = {
  POST_IDEA: "post-idea",
  HASHTAG: "hashtag",
  CONTENT_PLAN: "content-plan",
  STRATEGY_DOC: "strategy-doc",
} as const;

export type AIOutputSubtype = typeof AI_OUTPUT_SUBTYPE[keyof typeof AI_OUTPUT_SUBTYPE];

// ======================================
// Evaluation Decision (SSOT - kebab fixed)
// ======================================
export const EVALUATION_DECISION = {
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  NEEDS_REVISION: "needs-revision",
} as const;

export type EvaluationDecision = typeof EVALUATION_DECISION[keyof typeof EVALUATION_DECISION];

export const EVALUATION_DECISION_LABELS: Record<string, string> = {
  [EVALUATION_DECISION.ACCEPTED]: "採用",
  [EVALUATION_DECISION.REJECTED]: "却下",
  [EVALUATION_DECISION.NEEDS_REVISION]: "要修正",
};

// ======================================
// Evaluation Reason Tag (SSOT - kebab fixed)
// ======================================
export const EVALUATION_REASON_TAG = {
  TONE_MISMATCH: "tone-mismatch",
  BRAND_VIOLATION: "brand-violation",
  FACTUAL_ERROR: "factual-error",
  COMPLIANCE_RISK: "compliance-risk",
  MISSING_CTA: "missing-cta",
  OFF_TARGET: "off-target",
  TOO_LONG: "too-long",
  TOO_SHORT: "too-short",
  UNCLEAR: "unclear",
  FORMAT_WRONG: "format-wrong",
  DUPLICATE: "duplicate",
  NEEDS_MORE_INFO: "needs-more-info",
} as const;

export type EvaluationReasonTag = typeof EVALUATION_REASON_TAG[keyof typeof EVALUATION_REASON_TAG];

export const EVALUATION_REASON_TAG_LABELS: Record<string, string> = {
  [EVALUATION_REASON_TAG.TONE_MISMATCH]: "トーン不一致",
  [EVALUATION_REASON_TAG.BRAND_VIOLATION]: "禁止事項/ブランド違反",
  [EVALUATION_REASON_TAG.FACTUAL_ERROR]: "事実誤認",
  [EVALUATION_REASON_TAG.COMPLIANCE_RISK]: "法務/規約リスク",
  [EVALUATION_REASON_TAG.MISSING_CTA]: "CTA不足",
  [EVALUATION_REASON_TAG.OFF_TARGET]: "ターゲット不一致",
  [EVALUATION_REASON_TAG.TOO_LONG]: "長すぎ",
  [EVALUATION_REASON_TAG.TOO_SHORT]: "短すぎ",
  [EVALUATION_REASON_TAG.UNCLEAR]: "分かりにくい",
  [EVALUATION_REASON_TAG.FORMAT_WRONG]: "フォーマット違反",
  [EVALUATION_REASON_TAG.DUPLICATE]: "重複",
  [EVALUATION_REASON_TAG.NEEDS_MORE_INFO]: "情報不足",
};

// Optional: extra tags (non-SSOT) — keep only if current UI truly uses them
export const EVALUATION_REASON_TAG_EXTRA = {
  OFF_BRAND: "off-brand",
  LEGAL_RISK: "legal-risk",
  QUALITY_EXCELLENT: "quality-excellent",
  CREATIVE_OUTSTANDING: "creative-outstanding",
} as const;

// ======================================
// UI helper options (backward compatibility)
// ======================================
export function getContractStatusOptions() {
  return [
    { value: CLIENT_STAGE.LEAD, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LEAD] },
    { value: CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.FIRST_APPOINTMENT_SCHEDULED] },
    { value: CLIENT_STAGE.AI_URL_ISSUED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.AI_URL_ISSUED] },
    { value: CLIENT_STAGE.HEARING_COMPLETED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.HEARING_COMPLETED] },
    { value: CLIENT_STAGE.PROPOSAL_PREPARING, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSAL_PREPARING] },
    { value: CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSAL_MEETING_SCHEDULED] },
    { value: CLIENT_STAGE.PROPOSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PROPOSED] },
    { value: CLIENT_STAGE.CONTRACTED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.CONTRACTED] },
    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
    { value: CLIENT_STAGE.LOST, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LOST] },
    { value: CLIENT_STAGE.TERMINATED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.TERMINATED] },
  ];
}

export function getLegacyContractStatusOptions() {
  // Keep existing UI behavior (if it expects only active/paused/lead)
  return [
    { value: CLIENT_STAGE.LEAD, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.LEAD] },
    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
  ];
}

export function getContractModalStatusOptions() {
  // Keep existing UI behavior that shows "商談中" (legacy) in a modal
  // Note: saving should normalize legacy -> SSOT (do it in Usecase/migrate layer)
  return [
    { value: LEGACY_STAGE.NEGOTIATING, label: LEGACY_STAGE_LABELS[LEGACY_STAGE.NEGOTIATING] },
    { value: CLIENT_STAGE.ACTIVE, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.ACTIVE] },
    { value: CLIENT_STAGE.PAUSED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.PAUSED] },
    { value: CLIENT_STAGE.TERMINATED, label: CLIENT_STAGE_LABELS[CLIENT_STAGE.TERMINATED] },
  ];
}