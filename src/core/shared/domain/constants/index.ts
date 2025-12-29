// PALSS SYSTEM — SSOT/SEI: Domain Constants (Re-export)
// Clean Architecture: Domain — 依存ゼロ

// A) Members/Roles
export {
  MEMBER_ROLE,
  MEMBER_ROLE_LABEL,
  normalizeMemberRole,
  type MemberRole,
} from './memberRole';

// B) Tasks/Approvals
export {
  TASK_STATUS,
  TASK_STATUS_LABEL,
  normalizeTaskStatus,
  type TaskStatus,
} from './taskStatus';

export {
  APPROVAL_STATUS,
  APPROVAL_STATUS_LABEL,
  normalizeApprovalStatus,
  type ApprovalStatus,
} from './approvalStatus';

// C) Content
export {
  CONTENT_TYPE,
  CONTENT_TYPE_LABEL,
  normalizeContentType,
  type ContentType,
} from './contentType';

export {
  CONTENT_STATUS,
  CONTENT_STATUS_LABEL,
  normalizeContentStatus,
  type ContentStatus,
} from './contentStatus';
