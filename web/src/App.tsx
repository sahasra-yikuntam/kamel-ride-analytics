import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ControlBar } from "./components/ControlBar";
import { StatCards } from "./components/StatCards";
import { TimeseriesChart } from "./components/TimeseriesChart";
import { TopEventsChart } from "./components/TopEventsChart";
import { LiveFeed } from "./components/LiveFeed";
import { api, type RawEvent, type SummaryResult, type TimeseriesPoint, type TopEvent } from "./lib/api";
import { simulator } from "./lib/simulator";

const POLL_MS = 3000;

function bucketMinutesFor(windowMinutes: number): number {
  if (windowMinutes <= 15) return 1;
  if (windowMinutes <= 60) return 1;
  if (windowMinutes <= 360) return 5;
  return 15;
}

export default function App() {
  const [windowMinutes, setWindowMinutes] = useState(60);
  const [summary, setSummary] = useState<SummaryResult | null>(null);
  const [points, setPoints] = useState<TimeseriesPoint[]>([]);
  const [topEvents, setTopEvents] = useState<TopEvent[]>([]);
  const [recent, setRecent] = useState<RawEvent[]>([]);
  const [simulating, setSimulating] = useState(false);
  const [connected, setConnected] = useState(true);
  const [now, setNow] = useState(Date.now());

  const bucketMinutes = bucketMinutesFor(windowMinutes);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const [s, t, top, r] = await Promise.all([
          api.summary(windowMinutes),
          api.timeseries(windowMinutes, bucketMinutes),
          api.topEvents(windowMinutes, 8),
          api.recentEvents(50),
        ]);
        if (cancelled) return;
        setSummary(s);
        setPoints(t.points);
        setTopEvents(top.events);
        setRecent(r.events);
        setConnected(true);
      } catch {
        if (!cancelled) setConnected(false);
      }
    }

    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [windowMinutes, bucketMinutes]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  function toggleSimulate() {
    if (simulator.isRunning) {
      simulator.stop();
      setSimulating(false);
    } else {
      simulator.start(14);
      setSimulating(true);
    }
  }

  // Stop the simulator if the tab unmounts, so it doesn't run forever in dev.
  useEffect(() => {
    return () => simulator.stop();
  }, []);

  return (
    <div className="min-h-screen pb-16">
      <Header live={connected} />
      <ControlBar
        windowMinutes={windowMinutes}
        onWindowChange={setWindowMinutes}
        simulating={simulating}
        onToggleSimulate={toggleSimulate}
      />

      <main className="mt-6 flex flex-col gap-4 px-6 md:px-10">
        {!connected && (
          <div className="rounded-lg border border-dusk-rose/40 bg-dusk-rose/10 px-4 py-2 font-mono text-xs text-dusk-rose">
            Can't reach the API at the configured VITE_API_URL. Is `npm run dev` running in{" "}
            <span className="text-dusk-text">server/</span>?
          </div>
        )}

        <StatCards summary={summary} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TimeseriesChart points={points} bucketMinutes={bucketMinutes} />
          <TopEventsChart events={topEvents} />
        </div>

        <LiveFeed events={recent} now={now} />
      </main>

      <footer className="mt-10 px-6 font-mono text-[11px] text-dusk-muted md:px-10">
        Polling every {POLL_MS / 1000}s · window: last {windowMinutes >= 60 ? `${windowMinutes / 60}h` : `${windowMinutes}m`}
      </footer>
    </div>
  );
}
