// SSOT constants (UPPER_SNAKE) for persisted values
// Source: /src/docs/ssot/SSOT_REGISTRY.md
// Source: /src/docs/ssot/events/SSOT_EVENT_CATALOG.md

import {
  type ClientEventType,
  type ClientStage,
  type MemberRole,
} from './SSOT_REGISTRY';

export const MEMBER_ROLE = {
  SALES: 'sales',
  DIRECTION: 'direction',
  EDITOR: 'editor',
  CREATOR: 'creator',
  SUPPORT: 'support',
  CLIENT: 'client',
} as const satisfies Record<string, MemberRole>;

export const CLIENT_STAGE = {
  LEAD: 'lead',
  FIRST_APPOINTMENT_SCHEDULED: 'first-appointment-scheduled',
  AI_URL_ISSUED: 'ai-url-issued',
  HEARING_COMPLETED: 'hearing-completed',
  PROPOSAL_PREPARING: 'proposal-preparing',
  PROPOSAL_MEETING_SCHEDULED: 'proposal-meeting-scheduled',
  PROPOSED: 'proposed',
  CONTRACTED: 'contracted',
  ACTIVE: 'active',
  PAUSED: 'paused',
  LOST: 'lost',
  TERMINATED: 'terminated',
} as const satisfies Record<string, ClientStage>;

export const CLIENT_EVENT_TYPE = {
  CLIENT_CREATED: 'client-created',
  STAGE_CHANGED: 'stage-changed',
  SALES_OWNER_CHANGED: 'sales-owner-changed',
  DIRECTION_OWNER_CHANGED: 'direction-owner-changed',
  SUPPORT_OWNER_CHANGED: 'support-owner-changed',
  AI_URL_ISSUED: 'ai-url-issued',
  HEARING_COMPLETED: 'hearing-completed',
  PROPOSAL_READY: 'proposal-ready',
} as const satisfies Record<string, ClientEventType>;

export type { MemberRole, ClientStage, ClientEventType };
