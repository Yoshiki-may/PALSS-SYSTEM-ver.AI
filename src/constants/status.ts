// Status定数（Single Source of Truth）
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/core/modules/clients/domain/constants/status.ts を直接importすること

export {
  CLIENT_STAGE,
  LEGACY_STAGE,
  CONTRACT_STATUS,
  CLIENT_HEALTH_STATUS,
  CLIENT_STAGE_LABELS,
  LEGACY_STAGE_LABELS,
  CONTRACT_STATUS_LABELS,
  CLIENT_HEALTH_STATUS_LABELS,
  getContractStatusLabel,
  getClientHealthStatusLabel,
  migrateOldStatus,
  getContractStatusOptions,
  getLegacyContractStatusOptions,
  getContractModalStatusOptions,
  type ClientStage,
  type ContractStatus,
  type ClientHealthStatus,
} from '../core/modules/clients/domain/constants/status';