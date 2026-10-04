import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TRAJECTORY_OBSERVED, TRAJECTORY_PROJECTED } from "@/lib/demo-data";

export function RiskTrendChart({ scenario, height = 300 }: { scenario: boolean; height?: number }) {
  const data = [
    ...TRAJECTORY_OBSERVED.map((d) => ({ time: d.time, observed: d.risk })),
    ...TRAJECTORY_PROJECTED.slice(1).map((d) => ({
      time: d.time,
      projected: Math.min(98, d.risk + (scenario ? 7 : 0)),
    })),
  ];

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="time" tick={{ fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
          <ReTooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--color-border)" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="observed"
            name="Observed"
            stroke="#2563eb"
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="projected"
            name="Projected"
            stroke="#dc2626"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={{ r: 3 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
