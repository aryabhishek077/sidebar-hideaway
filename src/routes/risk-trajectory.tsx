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
    ...TRAJECTORY_META,
    current: Math.min(98, TRAJECTORY_META.current + bump),
    velocity: TRAJECTORY_META.velocity + (scenario ? 6 : 0),
  };

  const table = [...LOCATIONS]
    .map((l) => {
      const r = riskFor(l, "flash_flood", scenario);
      const ls = riskFor(l, "landslide", scenario);
      return r.score >= ls.score ? { loc: l, hazard: "Flash flood", ...r } : { loc: l, hazard: "Landslide", ...ls };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <KpiCard
          label="Current risk · Ralchham flash flood"
          value={meta.current}
          tone="critical"
          sub={<Velocity value={meta.velocity} />}
          icon={<TrendingUp className="h-5 w-5 text-critical" />}
        />
        <KpiCard label="Risk velocity" value={`+${meta.velocity.toFixed(1)}/hr`} tone="critical" sub="Rate of change" />
        <KpiCard label="Expected peak" value="92" tone="high" sub={meta.expectedPeak} />
        <KpiCard label="Time window" value="15:30–19:00" tone="moderate" sub={meta.window.replace("15:30 – 19:00 IST", "Projected risk window")} />
        <KpiCard label="Confidence" value={meta.confidence} tone="safe" sub="Projection confidence" icon={<Gauge className="h-5 w-5 text-safe" />} />
      </div>

      <Panel
        title="Risk trajectory — Ralchham flash flood"
        description="Observed values to 14:20 · projected beyond, with uncertainty widening"
      >
        <RiskTrendChart scenario={scenario} height={340} />
 Everything after this placeholder line will be replaced.
      </Panel>
    </div>
  );
}
