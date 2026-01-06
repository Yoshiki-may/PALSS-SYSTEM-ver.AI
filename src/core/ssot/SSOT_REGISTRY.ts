// SSOT Registry (frontend mirror)
// Source: /src/docs/ssot/SSOT_REGISTRY.md
// Source: /src/docs/ssot/events/SSOT_EVENT_CATALOG.md

export const MEMBER_ROLES = [
  'sales',
  'direction',
  'editor',
  'creator',
  'support',
  'client',
] as const;

export type MemberRole = typeof MEMBER_ROLES[number];

export const CLIENT_STAGES = [
  'lead',
  'first-appointment-scheduled',
  'ai-url-issued',
  'hearing-completed',
  'proposal-preparing',
  'proposal-meeting-scheduled',
  'proposed',
  'contracted',
  'active',
  'paused',
  'lost',
  'terminated',
] as const;

export type ClientStage = typeof CLIENT_STAGES[number];

export const CLIENT_EVENT_TYPES = [
  'client-created',
  'stage-changed',
  'sales-owner-changed',
  'direction-owner-changed',
  'support-owner-changed',
  'ai-url-issued',
  'hearing-completed',
  'proposal-ready',
] as const;

export type ClientEventType = typeof CLIENT_EVENT_TYPES[number];

export const SSOT_REGISTRY = {
  memberRoles: MEMBER_ROLES,
  clientStages: CLIENT_STAGES,
  clientEventTypes: CLIENT_EVENT_TYPES,
} as const;
