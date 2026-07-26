import type { AnalyticsEvent } from "./types";

export interface KamelAnalyticsConfig {
  /** Base URL of the collection API, e.g. "http://localhost:4000". */
  endpoint: string;
  /** Flush the queue after this many events. Default 20. */
  batchSize?: number;
  /** Flush the queue after this many ms, regardless of size. Default 5000. */
  flushIntervalMs?: number;
  /** Called with any flush error. Default: console.warn. */
  onError?: (err: unknown) => void;
}

function randomId(): string {
  // crypto.randomUUID is available in all modern browsers and Node 18+.
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Minimal, dependency-free analytics client.
 *
 * Usage:
 *   const analytics = new KamelAnalytics({ endpoint: "http://localhost:4000" });
 *   analytics.identify("driver_42");
 *   analytics.track("ride_requested", { pickupZone: "downtown" });
 */
export class KamelAnalytics {
  private queue: AnalyticsEvent[] = [];
  private sessionId: string = randomId();
  private userId?: string;
  private timer?: ReturnType<typeof setInterval>;
  private readonly config: Required<Omit<KamelAnalyticsConfig, "onError">> &
    Pick<KamelAnalyticsConfig, "onError">;

  constructor(config: KamelAnalyticsConfig) {
    this.config = {
      endpoint: config.endpoint.replace(/\/$/, ""),
      batchSize: config.batchSize ?? 20,
      flushIntervalMs: config.flushIntervalMs ?? 5000,
      onError: config.onError,
    };

    this.timer = setInterval(() => this.flush(), this.config.flushIntervalMs);

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") this.flush(/* beacon */ true);
      });
      window.addEventListener("beforeunload", () => this.flush(true));
    }
  }

  /** Associate all subsequent events with a known user id. */
  identify(userId: string): void {
    this.userId = userId;
  }

  /** Queue an event. Flushes automatically once batchSize is reached. */
  track(name: string, properties: Record<string, unknown> = {}): void {
    const event: AnalyticsEvent = {
      id: randomId(),
      name,
      properties,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
    };
    this.queue.push(event);

    if (this.queue.length >= this.config.batchSize) {
      void this.flush();
    }
  }

  /** Send whatever is queued right now. Safe to call manually. */
  async flush(useBeacon = false): Promise<void> {
    if (this.queue.length === 0) return;
    const events = this.queue;
    this.queue = [];

    const url = `${this.config.endpoint}/api/events`;
    const body = JSON.stringify({ events });

    try {
      if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        const ok = navigator.sendBeacon(url, blob);
        if (!ok) throw new Error("sendBeacon failed");
        return;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (!res.ok) throw new Error(`Flush failed with status ${res.status}`);
    } catch (err) {
      // Put the events back so we retry on the next flush instead of losing them.
      this.queue = [...events, ...this.queue];
      if (this.config.onError) {
        this.config.onError(err);
      } else {
        console.warn("[kamel-analytics] flush error", err);
      }
    }
  }

  /** Stop the flush timer (e.g. in tests or on teardown). */
  destroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
