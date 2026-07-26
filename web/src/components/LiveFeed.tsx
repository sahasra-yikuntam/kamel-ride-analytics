import type { RawEvent } from "../lib/api";

const EVENT_COLOR: Record<string, string> = {
  ride_requested: "bg-dusk-amber",
  ride_accepted: "bg-dusk-teal",
  ride_started: "bg-dusk-teal",
  ride_completed: "bg-dusk-green",
  ride_cancelled: "bg-dusk-rose",
  driver_online: "bg-dusk-muted",
  payment_completed: "bg-dusk-amber",
};

function relativeTime(ts: number, now: number): string {
  const diffSec = Math.max(0, Math.round((now - ts) / 1000));
  if (diffSec < 1) return "now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  return `${diffMin}m ago`;
}

function summarizeProps(properties: Record<string, unknown>): string {
  const entries = Object.entries(properties).slice(0, 3);
  if (entries.length === 0) return "";
  return entries.map(([k, v]) => `${k}=${typeof v === "number" ? v : String(v)}`).join("  ");
}

interface LiveFeedProps {
  events: RawEvent[];
  now: number;
}

export function LiveFeed({ events, now }: LiveFeedProps) {
  return (
    <div className="rounded-xl border border-dusk-border bg-dusk-panel p-5 shadow-panel">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold text-dusk-text">Live feed</h2>
        <span className="font-mono text-[11px] text-dusk-muted">{events.length} recent</span>
      </div>

      {events.length === 0 ? (
        <div className="flex h-48 items-center justify-center font-mono text-xs text-dusk-muted">
          No events yet — start simulated traffic to see the feed fill in.
        </div>
      ) : (
        <ul className="feed-scroll h-64 space-y-1.5 overflow-y-auto pr-1">
          {events.map((e) => (
            <li
              key={e.id}
              className="flex items-center gap-3 rounded-lg border border-dusk-border/60 bg-dusk-panel2 px-3 py-2 font-mono text-xs"
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${EVENT_COLOR[e.name] ?? "bg-dusk-muted"}`} />
              <span className="w-36 shrink-0 truncate text-dusk-text">{e.name}</span>
              <span className="min-w-0 flex-1 truncate text-dusk-muted">{summarizeProps(e.properties)}</span>
              <span className="shrink-0 text-dusk-muted">{relativeTime(e.timestamp, now)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
