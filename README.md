# Kamel Ride — Event Analytics

A small end-to-end system, written entirely in TypeScript, that collects product events
from a client and shows live analytics in a dashboard. Built for the Kamel Ride
take-home assignment.

**What's here**

- `sdk/` — a tiny, dependency-free analytics client (`track()`, `identify()`) that
  batches events and flushes them to the collection API. This is the piece a real
  Kamel Ride app (rider app, driver app, web) would import.
- `server/` — an Express + TypeScript API that ingests events, stores them, and
  exposes aggregated analytics endpoints.
- `web/` — a React + TypeScript dashboard that polls those endpoints and renders
  live charts, stats, and an event feed. It also has a "simulate traffic" panel
  that uses the SDK to generate realistic ride-hailing events, so the dashboard
  isn't empty on first run.

## Quick start

You need two terminals (API + dashboard). Node 18+ recommended.

```bash
# Terminal 1 — API (http://localhost:4000)
cd server
npm install
npm run dev

# Terminal 2 — Dashboard (http://localhost:5173)
cd web
npm install
npm run dev
```

Open http://localhost:5173. Click "Simulate traffic" in the dashboard to generate
a stream of ride events (ride_requested → ride_accepted → ride_started →
ride_completed/ride_cancelled, plus driver_online and payment_completed), and
watch the charts update in real time.

## Architecture

```
 SDK (track/identify)                    Dashboard (React)
        │  batches events                       │  polls every 3s
        ▼                                        ▼
   POST /api/events  ───────────────►   GET /api/analytics/*
        │                                        │
        └──────────────►  EventStore  ◄──────────┘
                        (in-memory + JSON
                         file persistence)
```

**Event model** (`server/src/types.ts`, mirrored in `sdk/track.ts`)

```ts
interface AnalyticsEvent {
  id: string;
  name: string;                    // e.g. "ride_completed"
  properties: Record<string, unknown>;
  timestamp: number;               // epoch ms, set client-side
  sessionId: string;               // stable per SDK instance
  userId?: string;                 // set via identify()
}
```

**API** (`server/src/index.ts`)

- `POST /api/events` — accepts a batch (`{ events: AnalyticsEvent[] }`), validates
  with `zod`, appends to the store. Returns `202` with the count accepted.
- `GET /api/analytics/summary?windowMinutes=60` — total events, unique sessions,
  unique event names, events/minute, in the trailing window.
- `GET /api/analytics/timeseries?windowMinutes=60&bucketMinutes=1` — bucketed
  counts, shaped for a time-series chart.
- `GET /api/analytics/top-events?windowMinutes=60&limit=8` — event names ranked
  by count, for a bar chart.
- `GET /api/events/recent?limit=50` — most recent raw events, for the live feed.
- `GET /api/health` — liveness check.

**Storage** — `EventStore` keeps events in memory (fast, and the dashboard is
read-heavy) and persists to `server/data/events.json` on a debounced timer so a
restart doesn't lose data. This is intentionally simple rather than reaching for
a database: the assignment is about the collection → aggregation → visualization
pipeline, not schema design. Swapping `EventStore` for a Postgres-backed
implementation would only touch that one file — everything else talks to it
through a small interface.

**SDK** (`sdk/track.ts`) — queues events in memory, flushes when the batch hits
20 events or every 5 seconds (whichever first), and also flushes on
`visibilitychange`/`beforeunload` via `navigator.sendBeacon` so events aren't
lost when a tab closes mid-batch. It has zero runtime dependencies so it can be
dropped into any frontend.

## Design decisions / tradeoffs

- **Polling over WebSockets.** The dashboard polls every 3s instead of a push
  channel. Simpler to implement correctly and plenty fast for a monitoring
  dashboard; a real-time trip map would justify the extra complexity of
  WebSockets, this didn't.
- **JSON file over a database.** Keeps the take-home runnable with zero setup.
  The store is behind an interface so this is a one-file swap later.
- **Batching in the SDK.** A ride-hailing app can fire many events per trip
  (location pings, state changes); batching avoids a network request per event.
- **Validation at the boundary.** `zod` schemas reject malformed events at
  `POST /api/events` rather than trusting the client, since the SDK could end up
  embedded in apps Kamel Ride doesn't fully control (partner integrations, etc).

## What I'd do next with more time

- Move storage to Postgres/Timescale for real retention and faster range queries.
- WebSocket push for the live feed instead of polling.
- Auth on the ingestion endpoint (an API key per app/environment).
- Funnel view (ride_requested → ride_accepted → ride_completed conversion, with
  drop-off by step) — the event model already supports it.
