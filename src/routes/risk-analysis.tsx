import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HazardToggle, KpiCard, Panel, RiskBadge, ScoreBar } from "@/components/shared";
import {
  ENV_TREND,
  LOCATIONS,
  riskFor,
  soilFor,
  type Hazard,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/risk-analysis")({
  head: () => ({
    meta: [
      { title: "Risk Analysis — HIMRAKSHA" },
      {
        name: "description",
        content: "Why the model considers an area risky — soil state and contributing factors.",
      },
      { property: "og:title", content: "Risk Analysis — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Explainable risk: raw vs calibrated probability, soil state and key drivers.",
      },
    ],
  }),
  component: RiskAnalysis,
});

function qualitative(label: "High" | "Moderate" | "Low") {
  const style =
    label === "High"
      ? "bg-critical/10 text-critical"
      : label === "Moderate"
        ? "bg-moderate/25 text-foreground"
        : "bg-safe/10 text-safe";
  return (
    <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide ${style}`}>
      {label}
    </span>
  );
}

function RiskAnalysis() {
  const { scenario } = useDemo();
  const [hazard, setHazard] = useState<Hazard>("flash_flood");
  const [locId, setLocId] = useState("ralchham");
  const location = LOCATIONS.find((l) => l.id === locId)!;

  const risk = riskFor(location, hazard, scenario);
  const raw = +(risk.score / 100 + 0.04).toFixed(2); // demo raw probability
  const calibrated = +(risk.score / 100).toFixed(2);
  const soil = soilFor(location, scenario);

  const soilLabel = soil >= 75 ? "High" : soil >= 60 ? "Moderate" : "Low";
  const rainLabel = location.rain6h >= 40 ? "High" : location.rain6h >= 20 ? "Moderate" : "Low";
  const antecedentLabel =
    location.rain24h >= 60 ? "High" : location.rain24h >= 35 ? "Moderate" : "Low";
  const slopeLabel = location.slope >= 25 ? "High" : location.slope >= 15 ? "Moderate" : "Low";
  const ksatLabel = location.ksat <= 10 ? "High" : location.ksat <= 14 ? "Moderate" : "Low";
  const hydroLabel = /rising|\+/i.test(location.hydro) ? "High" : "Low";

  const factors = [
    { name: "Recent rainfall", value: `${location.rain6h} mm / 6 h`, level: rainLabel },
    { name: "Antecedent rainfall", value: `${location.rain24h} mm / 24 h`, level: antecedentLabel },
    { name: "Estimated soil state", value: `${soil}% saturated`, level: soilLabel },
    { name: "Slope", value: `${location.slope}°`, level: slopeLabel },
    { name: "Ksat (infiltration)", value: `${location.ksat} mm/hr`, level: ksatLabel },
    { name: "Hydrological indicator", value: location.hydro, level: hydroLabel },
  ];

  const trend = ENV_TREND.map((d) => ({ ...d, soil: Math.min(98, d.soil + (scenario ? 8 : 0)) }));

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <HazardToggle value={hazard} onChange={setHazard} />
        <Select value={locId} onValueChange={setLocId}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent>
            {LOCATIONS.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Risk numbers */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <KpiCard label="Raw probability" value={raw.toFixed(2)} tone="flood" sub="Model output" />
        <KpiCard
          label="Calibrated probability"
          value={calibrated.toFixed(2)}
          tone="flood"
          sub="After calibration"
        />
        <KpiCard label="Risk score" value={risk.score} tone="high" sub={location.name} />
        <div className="flex items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 shadow-sm">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Risk level</p>
            <RiskBadge level={risk.level} className="mt-1" />
          </div>
        </div>
        <KpiCard
          label="Risk velocity"
          value={`+${risk.velocity.toFixed(1)}/hr`}
          tone="critical"
          sub="Change per hour"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Soil-state estimation */}
        <Panel title="Soil-state estimation" description="Antecedent wetness driving the risk">
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-muted-foreground">Estimated soil state</span>
                <span className="font-semibold tabular-nums">{soil}% saturated</span>
              </div>
              <ScoreBar score={soil} />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-muted/60 p-2.5">
                <dt className="text-muted-foreground">SMAP soil moisture</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{location.smap} m³/m³</dd>
              </div>
              <div className="rounded-lg bg-muted/60 p-2.5">
                <dt className="text-muted-foreground">Rain since observation</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{location.rain6h} mm / 6 h</dd>
              </div>
              <div className="rounded-lg bg-muted/60 p-2.5">
                <dt className="text-muted-foreground">Ksat</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{location.ksat} mm/hr</dd>
              </div>
            </dl>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Soil state is estimated by propagating recent rainfall into the last satellite soil
              moisture observation. It is a demonstration estimate — DEMO MODE.
            </p>
          </div>
        </Panel>

        {/* Why is risk increasing */}
        <Panel
          title="Why is risk increasing?"
          description={`Most important contributing factors · ${location.name}`}
        >
          <ul className="divide-y">
            {factors.map((f) => (
              <li key={f.name} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{f.value}</p>
                </div>
                {qualitative(f.level as "High" | "Moderate" | "Low")}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Contributions are shown as qualitative levels, not precise percentages.
          </p>
        </Panel>
      </div>

      <Panel title="Environmental trend" description="Rainfall and soil saturation · last 12 h">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={1} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 10 }} />
              <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                yAxisId="left"
                dataKey="rain"
                name="Rainfall mm/h"
                fill="#0ea5e9"
                fillOpacity={0.7}
                radius={[3, 3, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="soil"
                name="Soil saturation %"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
