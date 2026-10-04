import { createFileRoute } from "@tanstack/react-router";
import { Gauge, TrendingUp } from "lucide-react";
import { KpiCard, Panel, RiskBadge, Velocity } from "@/components/shared";
import { RiskTrendChart } from "@/components/risk-trend-chart";
import { LOCATIONS, TRAJECTORY_META, riskFor } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/risk-trajectory")({
  head: () => ({
    meta: [
      { title: "Risk Trajectory — HIMRAKSHA" },
      {
        name: "description",
        content: "How risk is evolving over time — observed, current and projected.",
      },
      { property: "og:title", content: "Risk Trajectory — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Risk is changing — how quickly, and where it may go next.",
      },
    ],
  }),
  component: RiskTrajectory,
});

function RiskTrajectory() {
  const { scenario } = useDemo();
  const bump = scenario ? 7 : 0;
  const meta = {
    current: Math.min(98, TRAJECTORY_META.current + bump),
    velocity: +(TRAJECTORY_META.velocity + (scenario ? 6 : 0)).toFixed(1),
    expectedPeak: TRAJECTORY_META.expectedPeak,
    window: TRAJECTORY_META.window,
    confidence: TRAJECTORY_META.confidence,
  };

  const table = [...LOCATIONS]
    .map((l) => {
      const fl = riskFor(l, "flash_flood", scenario);
      const ls = riskFor(l, "landslide", scenario);
      return fl.score >= ls.score
        ? { loc: l, hazard: "Flash flood" as const, ...fl }
        : { loc: l, hazard: "Landslide" as const, ...ls };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <KpiCard
          label="Current risk · Ralchham flood"
          value={meta.current}
          tone="critical"
          sub={<Velocity value={meta.velocity} />}
          icon={<TrendingUp className="h-5 w-5 text-critical" />}
        />
        <KpiCard
          label="Risk velocity"
          value={`+${meta.velocity.toFixed(1)}/hr`}
          tone="critical"
          sub="Rate of change"
        />
        <KpiCard label="Expected peak" value="≈ 92" tone="high" sub={meta.expectedPeak} />
        <KpiCard label="Projected window" value="15:30–19:00" tone="moderate" sub={meta.window} />
        <KpiCard
          label="Confidence"
          value={meta.confidence}
          tone="safe"
          sub="Projection confidence"
          icon={<Gauge className="h-5 w-5 text-safe" />}
        />
      </div>

      <Panel
        title="Risk trajectory — Ralchham flash flood"
        description="Observed values to 14:20 · projected beyond, uncertainty widening with horizon"
      >
        <RiskTrendChart scenario={scenario} height={340} />
        <p className="mt-2 text-xs text-muted-foreground">
          The projection assumes rainfall continues at the current intensity. The shaded window
          narrows as ground observations arrive — DEMO MODE, simulated values.
        </p>
      </Panel>

      <Panel title="Trajectory by location" description="Dominant hazard per location">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-2 pr-3 font-semibold">Location</th>
                <th className="py-2 pr-3 font-semibold">Hazard</th>
                <th className="py-2 pr-3 font-semibold">Current risk</th>
                <th className="py-2 pr-3 font-semibold">Velocity</th>
                <th className="py-2 pr-3 font-semibold">Expected peak</th>
                <th className="py-2 pr-3 font-semibold">Window</th>
                <th className="py-2 font-semibold">Level</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r) => (
                <tr key={r.loc.id} className="border-b last:border-0">
                  <td className="py-2.5 pr-3 font-semibold">{r.loc.name}</td>
                  <td
                    className={`py-2.5 pr-3 text-xs font-semibold ${r.hazard === "Flash flood" ? "text-flood" : "text-landslide"}`}
                  >
                    {r.hazard}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold tabular-nums">{r.score}</td>
                  <td className="py-2.5 pr-3">
                    <Velocity value={r.velocity} />
                  </td>
                  <td className="py-2.5 pr-3 text-xs tabular-nums">
                    {Math.min(98, r.score + Math.round(r.velocity * 0.8))}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-muted-foreground">
                    {r.velocity >= 8 ? "15:30–19:00 IST" : "Stable / receding"}
                  </td>
                  <td className="py-2.5">
                    <RiskBadge level={r.level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
