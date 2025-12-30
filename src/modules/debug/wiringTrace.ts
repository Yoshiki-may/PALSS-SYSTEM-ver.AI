// Wiring trace utility (console-only, UI-neutral)
const wiringTraceEnabled = import.meta.env.VITE_WIRING_TRACE === '1';

export function traceWiring(event: string, payload?: Record<string, unknown>): void {
  if (!wiringTraceEnabled) {
    return;
  }

  if (payload) {
    console.log(`[WIRING_TRACE] ${event}`, payload);
    return;
  }

  console.log(`[WIRING_TRACE] ${event}`);
}
