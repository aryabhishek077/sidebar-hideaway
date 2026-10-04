import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
import { HazardToggle, Panel, RiskBadge } from "@/components/shared";
import { LOCATIONS, PREDICTIONS, forecastSeries, riskFor, type Hazard } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/predictions")({
  head: () => ({
    meta: [
      { title: "Predictions — HIMRAKSHA" },
      {
        name: "description",
        content: "Separate flash-flood and landslide predictions with key environmental inputs.",
      },
      { property: "og:title", content: "Predictions — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Raw and calibrated probabilities per hazard, kept separate by design.",
      },
    ],
  }),
  component: Predictions,
});

function PredictionCard({ hazard }: { hazard: "flash_flood" | "landslide" }) {
  const { scenario } = useDemo();
  const p = PREDICTIONS[hazard];
  const bump = scenario && hazard === "flash_flood" ? 7 : 0;
  const score = Math.min(98, p.score + bump);
  const calibrated = +(score / 100).toFixed(2);
  const raw = +(calibrated + 0.04).toFixed(2);

  return (
    <Panel
      title={hazard === "flash_flood" ? "Flash Flood Prediction" : "Landslide Prediction"}
      description={hazard === "flash_flood" ? "Ralchham · highest-risk location" : "District-wide reference location"}
      actions={<RiskBadge level={score >= 75 ? "CRITICAL" : score >= 60 ? "HIGH" : score >= 40 ? "MODERATE" : "LOW"} score={score} />}
    >
      <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Raw probability</p>
          <p className="text-lg font-bold tabular-nums">{raw.toFixed(2)}</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Calibrated probability</p>
          <p className="text-lg font-bold tabular-nums">{calibrated.toFixed(2)}</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Risk score</p>
          <p className="text-lg font-bold tabular-nums">{score}</p>
        </div>
        <div className="rounded-lg bg-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Risk level</p>
          <p className="text-lg font-bold">
            {score >= 75 ? "CRITICAL" : score >= 60 ? "HIGH" : score >= 40 ? "MODERATE" : "LOW"}
          </p>
        </div>
      </div>
      <div className="mt-3">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Key environmental inputs
        </p>
        <div className="flex flex-wrap gap-1.5">
          {p.inputs.map((i) => (
            <span
              key={i}
              className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
            >
              {i}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Flood and landslide hazards are modeled separately — no combined probability is computed.
      </p>
    </Panel>
  );
}

function Predictions() {
  const { scenario } = useDemo();
  const [hazard, setHazard] = useState<Hazard>("flash_flood");
  const series = forecastSeries(scenario);
  const key = hazard === "flash_flood" ? "flood" : "landslide";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <PredictionCard hazard="flash_flood" />
        <PredictionCard hazard="landslide" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Location-wise predictions" description="Current model output per location">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Location</th>
                  <th className="py-2 pr-3 font-semibold">Flash flood</th>
                  <th className="py-2 pr-3 font-semibold">Landslide</th>
                  <th className="py-2 font-semibold">Levels</th>
                </tr>
              </thead>
              <tbody>
                {LOCATIONS.map((l) => {
                  const fl = riskFor(l, "flash_flood", scenario);
                  const ls = riskFor(l, "landslide", scenario);
                  return (
                    <tr key={l.id} className="border-b last:border-0">
                      <td className="py-2.5 pr-3 font-semibold">{l.name}</td>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-flood">
                        {fl.score}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold tabular-nums text-landslide">
                        {ls.score}
                      </td>
                      <td className="flex gap-1.5 py-2.5">
                        <RiskBadge level={fl.level} />
                        <RiskBadge level={ls.level} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Forecast"
          description="Model-projected risk, next 6 hours"
          actions={<HazardToggle value={hazard} onChange={setHazard} />}
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey={key}
                  name={hazard === "flash_flood" ? "Flash-flood risk" : "Landslide risk"}
                  stroke={hazard === "flash_flood" ? "#2563eb" : "#b45309"}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
