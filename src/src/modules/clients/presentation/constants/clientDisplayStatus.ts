// Client Display Status (UI 3-value system)
// Presentation Layer: UI-specific constants for simplified status display
// NOTE: This is NOT SSOT. SSOT is ClientStage (12 values).
// This is a UI-only simplification for Clients list display.

export const CLIENT_DISPLAY_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  PAUSED: 'paused',
} as const;

export type ClientDisplayStatus = typeof CLIENT_DISPLAY_STATUS[keyof typeof CLIENT_DISPLAY_STATUS];

// Type guard
export function isClientDisplayStatus(value: string): value is ClientDisplayStatus {
  return Object.values(CLIENT_DISPLAY_STATUS).includes(value as ClientDisplayStatus);
}
