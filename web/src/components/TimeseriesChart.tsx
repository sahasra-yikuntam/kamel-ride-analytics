import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TimeseriesPoint } from "../lib/api";

interface TimeseriesChartProps {
  points: TimeseriesPoint[];
  bucketMinutes: number;
}

function formatTick(ts: number, bucketMinutes: number) {
  const d = new Date(ts);
  if (bucketMinutes >= 60) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function TimeseriesChart({ points, bucketMinutes }: TimeseriesChartProps) {
  const data = points.map((p) => ({ ...p, label: formatTick(p.bucketStart, bucketMinutes) }));

  return (
    <div className="rounded-xl border border-dusk-border bg-dusk-panel p-5 shadow-panel">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold text-dusk-text">Events over time</h2>
        <span className="font-mono text-[11px] text-dusk-muted">bucket: {bucketMinutes}m</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="eventsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E8A33D" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#E8A33D" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#262E42" strokeDasharray="3 5" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#8D96AE", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "#262E42" }}
              tickLine={false}
              minTickGap={40}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#8D96AE", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={{
                background: "#191F2E",
                border: "1px solid #262E42",
                borderRadius: 8,
                fontSize: 12,
                fontFamily: "JetBrains Mono",
              }}
              labelStyle={{ color: "#8D96AE" }}
              itemStyle={{ color: "#E8A33D" }}
              formatter={(value: number) => [value, "events"]}
            />
            <Area type="monotone" dataKey="count" stroke="#E8A33D" strokeWidth={2} fill="url(#eventsFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
