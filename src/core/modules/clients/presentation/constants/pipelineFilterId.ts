// Pipeline Filter ID (UI 5-value system + 'all')
// Presentation Layer: UI-specific constants for pipeline filtering
// NOTE: This is NOT SSOT. SSOT is ClientStage (12 values).
// This is a UI-only filtering system for the Clients pipeline view.

export const PIPELINE_FILTER_ID = {
  ALL: 'all',
  LEAD: 'lead',
  PROPOSAL: 'proposal',
  NEGOTIATION: 'negotiation',
  CONTRACT: 'contract',
  ACTIVE: 'active',
} as const;

export type PipelineFilterId = typeof PIPELINE_FILTER_ID[keyof typeof PIPELINE_FILTER_ID];

// Type guard
export function isPipelineFilterId(value: string): value is PipelineFilterId {
  return Object.values(PIPELINE_FILTER_ID).includes(value as PipelineFilterId);
}
