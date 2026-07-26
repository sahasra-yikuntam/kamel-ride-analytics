const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export interface SummaryResult {
  windowMinutes: number;
  totalEvents: number;
  uniqueSessions: number;
  uniqueEventNames: number;
  eventsPerMinute: number;
}

export interface TimeseriesPoint {
  bucketStart: number;
  count: number;
}

export interface TopEvent {
  name: string;
  count: number;
}

export interface RawEvent {
  id: string;
  name: string;
  properties: Record<string, unknown>;
  timestamp: number;
  sessionId: string;
  userId?: string;
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  summary: (windowMinutes: number) =>
    getJSON<SummaryResult>(`/api/analytics/summary?windowMinutes=${windowMinutes}`),
  timeseries: (windowMinutes: number, bucketMinutes: number) =>
    getJSON<{ points: TimeseriesPoint[] }>(
      `/api/analytics/timeseries?windowMinutes=${windowMinutes}&bucketMinutes=${bucketMinutes}`
    ),
  topEvents: (windowMinutes: number, limit = 8) =>
    getJSON<{ events: TopEvent[] }>(
      `/api/analytics/top-events?windowMinutes=${windowMinutes}&limit=${limit}`
    ),
  recentEvents: (limit = 50) => getJSON<{ events: RawEvent[] }>(`/api/events/recent?limit=${limit}`),
};

export const API_BASE_URL = API_URL;
