import express from "express";
import cors from "cors";
import { EventStore } from "./eventStore.js";
import { eventBatchSchema } from "./types.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const store = new EventStore();

function parseWindowMinutes(value: unknown, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, 60 * 24 * 7); // cap at 7 days
}

function parseLimit(value: unknown, fallback: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, max);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// sendBeacon posts a Blob without a JSON content-type, so also accept text/plain.
app.post("/api/events", express.text({ type: ["text/plain", "application/json"], limit: "1mb" }), (req, res) => {
  let body: unknown = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Body must be valid JSON." });
    }
  }

  const parsed = eventBatchSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid event batch.", details: parsed.error.flatten() });
  }

  store.add(parsed.data.events);
  res.status(202).json({ accepted: parsed.data.events.length });
});

app.get("/api/analytics/summary", (req, res) => {
  const windowMinutes = parseWindowMinutes(req.query.windowMinutes, 60);
  res.json(store.summary(windowMinutes));
});

app.get("/api/analytics/timeseries", (req, res) => {
  const windowMinutes = parseWindowMinutes(req.query.windowMinutes, 60);
  const bucketMinutes = parseWindowMinutes(req.query.bucketMinutes, 1);
  res.json({ points: store.timeseries(windowMinutes, bucketMinutes) });
});

app.get("/api/analytics/top-events", (req, res) => {
  const windowMinutes = parseWindowMinutes(req.query.windowMinutes, 60);
  const limit = parseLimit(req.query.limit, 8, 50);
  res.json({ events: store.topEvents(windowMinutes, limit) });
});

app.get("/api/events/recent", (req, res) => {
  const limit = parseLimit(req.query.limit, 50, 500);
  res.json({ events: store.recent(limit) });
});

async function main() {
  await store.init();
  app.listen(PORT, () => {
    console.log(`[server] Kamel Ride analytics API listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
