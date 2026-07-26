/**
 * Shared event shape. This file has no dependencies so it can be copy-referenced
 * (or, in a real monorepo, imported as a shared package) by both the SDK and the
 * server without pulling in server-only or browser-only code.
 */

export interface AnalyticsEvent {
  /** Unique id, generated client-side so retries don't create duplicates. */
  id: string;
  /** Event name, e.g. "ride_requested". Convention: snake_case, past-tense verb. */
  name: string;
  /** Free-form event payload. Keep it flat and JSON-serializable. */
  properties: Record<string, unknown>;
  /** Epoch milliseconds, set at the moment the event occurred (client-side). */
  timestamp: number;
  /** Stable per browser tab / app session. Used to compute unique-session counts. */
  sessionId: string;
  /** Set once `identify()` has been called; omitted for anonymous events. */
  userId?: string;
}

export interface EventBatch {
  events: AnalyticsEvent[];
}
