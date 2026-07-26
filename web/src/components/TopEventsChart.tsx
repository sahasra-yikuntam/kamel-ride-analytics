import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TopEvent } from "../lib/api";

interface TopEventsChartProps {
  events: TopEvent[];
}

export function TopEventsChart({ events }: TopEventsChartProps) {
  const data = [...events].reverse();

  return (
    <div className="rounded-xl border border-dusk-border bg-dusk-panel p-5 shadow-panel">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold text-dusk-text">Top events</h2>
        <span className="font-mono text-[11px] text-dusk-muted">by count</span>
      </div>
      <div className="h-64">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center font-mono text-xs text-dusk-muted">
            No events in this window yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#262E42" strokeDasharray="3 5" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: "#8D96AE", fontSize: 11, fontFamily: "JetBrains Mono" }}
                axisLine={{ stroke: "#262E42" }}
                tickLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={120}
                tick={{ fill: "#EDEFF4", fontSize: 11, fontFamily: "JetBrains Mono" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(69, 196, 192, 0.06)" }}
                contentStyle={{
                  background: "#191F2E",
                  border: "1px solid #262E42",
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: "JetBrains Mono",
                }}
                labelStyle={{ color: "#8D96AE" }}
                itemStyle={{ color: "#45C4C0" }}
              />
              <Bar dataKey="count" fill="#45C4C0" radius={[0, 4, 4, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
