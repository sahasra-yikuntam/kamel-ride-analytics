import type { SummaryResult } from "../lib/api";

interface StatCardsProps {
  summary: SummaryResult | null;
}

function Card({ eyebrow, value, suffix }: { eyebrow: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-xl border border-dusk-border bg-dusk-panel p-5 shadow-panel">
      <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-dusk-muted">{eyebrow}</div>
      <div className="mt-2 font-display text-3xl font-semibold text-dusk-text">
        {value}
        {suffix && <span className="ml-1 text-base font-normal text-dusk-muted">{suffix}</span>}
      </div>
    </div>
  );
}

export function StatCards({ summary }: StatCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Card eyebrow="Total events" value={summary ? summary.totalEvents.toLocaleString() : "—"} />
      <Card eyebrow="Unique sessions" value={summary ? summary.uniqueSessions.toLocaleString() : "—"} />
      <Card eyebrow="Event types" value={summary ? summary.uniqueEventNames.toLocaleString() : "—"} />
      <Card
        eyebrow="Throughput"
        value={summary ? summary.eventsPerMinute.toFixed(1) : "—"}
        suffix="/ min"
      />
    </div>
  );
}
