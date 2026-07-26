import { promises as fs } from "node:fs";
import path from "node:path";
import type { AnalyticsEvent } from "./types.js";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "events.json");
const PERSIST_DEBOUNCE_MS = 1000;

export interface SummaryResult {
  windowMinutes: number;
  totalEvents: number;
  uniqueSessions: number;
  uniqueEventNames: number;
  eventsPerMinute: number;
}

export interface TimeseriesPoint {
  bucketStart: number; // epoch ms
  count: number;
}

export interface TopEvent {
  name: string;
  count: number;
}

/**
 * Holds all events in memory for fast aggregation (this is a monitoring
 * dashboard — reads vastly outnumber writes, and the working set is small
 * enough to keep resident). Writes are persisted to a JSON file on a
 * debounced timer so a server restart during local dev doesn't lose data.
 *
 * Swapping this for a real database later only means implementing the same
 * four methods against Postgres/Timescale — nothing else in the app touches
 * storage directly.
 */
export class EventStore {
  private events: AnalyticsEvent[] = [];
  private persistTimer?: ReturnType<typeof setTimeout>;

  async init(): Promise<void> {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const raw = await fs.readFile(DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw) as AnalyticsEvent[];
      if (Array.isArray(parsed)) this.events = parsed;
      console.log(`[eventStore] loaded ${this.events.length} events from disk`);
    } catch {
      // No file yet on first run — that's fine.
      this.events = [];
    }
  }

  add(events: AnalyticsEvent[]): void {
    this.events.push(...events);
    this.schedulePersist();
  }

  recent(limit: number): AnalyticsEvent[] {
    return this.events.slice(-limit).reverse();
  }

  summary(windowMinutes: number): SummaryResult {
    const inWindow = this.inWindow(windowMinutes);
    const uniqueSessions = new Set(inWindow.map((e) => e.sessionId)).size;
    const uniqueEventNames = new Set(inWindow.map((e) => e.name)).size;
    return {
      windowMinutes,
      totalEvents: inWindow.length,
      uniqueSessions,
      uniqueEventNames,
      eventsPerMinute: windowMinutes > 0 ? inWindow.length / windowMinutes : 0,
    };
  }

  timeseries(windowMinutes: number, bucketMinutes: number): TimeseriesPoint[] {
    const bucketMs = bucketMinutes * 60_000;
    const now = Date.now();
    const start = now - windowMinutes * 60_000;
    const bucketCount = Math.max(1, Math.ceil((now - start) / bucketMs));

    const buckets: TimeseriesPoint[] = Array.from({ length: bucketCount }, (_, i) => ({
      bucketStart: start + i * bucketMs,
      count: 0,
    }));

    for (const e of this.events) {
      if (e.timestamp < start || e.timestamp > now) continue;
      const idx = Math.min(bucketCount - 1, Math.floor((e.timestamp - start) / bucketMs));
      buckets[idx].count += 1;
    }

    return buckets;
  }

  topEvents(windowMinutes: number, limit: number): TopEvent[] {
    const inWindow = this.inWindow(windowMinutes);
    const counts = new Map<string, number>();
    for (const e of inWindow) {
      counts.set(e.name, (counts.get(e.name) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  private inWindow(windowMinutes: number): AnalyticsEvent[] {
    const cutoff = Date.now() - windowMinutes * 60_000;
    return this.events.filter((e) => e.timestamp >= cutoff);
  }

  private schedulePersist(): void {
    if (this.persistTimer) return;
    this.persistTimer = setTimeout(() => {
      this.persistTimer = undefined;
      void this.persist();
    }, PERSIST_DEBOUNCE_MS);
  }

  private async persist(): Promise<void> {
    try {
      // Cap the on-disk history so local dev doesn't grow the file forever.
      const toWrite = this.events.slice(-20_000);
      await fs.writeFile(DATA_FILE, JSON.stringify(toWrite), "utf-8");
    } catch (err) {
      console.error("[eventStore] failed to persist events", err);
    }
  }
}
