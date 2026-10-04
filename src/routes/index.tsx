import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, CloudRain, Mountain, Route as RouteIcon, Users } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Bar,
  BarChart,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HsMap } from "@/components/hs-map";
import { KpiCard, Panel, RiskBadge, ScoreBar, Velocity } from "@/components/shared";
import { RiskTrendChart } from "@/components/risk-trend-chart";
import {
  ALERTS,
  ENV_TREND,
  EVAC_ROUTES,
  LOCATIONS,
  dominantHazard,
  riskFor,
  routeStatus,
  soilFor,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — HIMRAKSHA" },
      {
        name: "description",
        content:
          "District-wide flash-flood and landslide risk, priority queue and current situation at a glance.",
      },
      { property: "og:title", content: "Overview — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Where is the risk, how high is it, how fast is it changing, what to do next.",
      },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { scenario } = useDemo();
  const [selected, setSelected] = useState("ralchham");

  const scored = LOCATIONS.map((l) => {
    const h = dominantHazard(l, scenario);
    const risk = riskFor(l, h, scenario);
    return { loc: l, hazard: h, ...risk };
  });
  const priority = [...scored].sort((a, b) => b.score - a.score);

  const maxFlood = Math.max(...LOCATIONS.map((l) => riskFor(l, "flash_flood", scenario).score));
  const maxLandslide = Math.max(
    ...LOCATIONS.map((l) => riskFor(l, "landslide", scenario).score),
  );
  const topFlood = [...LOCATIONS].sort(
    (a, b) => riskFor(b, "flash_flood", scenario).score - riskFor(a, "flash_flood", scenario).score,
  )[0]!;
  const topLandslide = [...LOCATIONS].sort(
    (a, b) =>
      riskFor(b, "landslide", scenario).score - riskFor(a, "landslide", scenario).score,
  )[0]!;
  const exposed = scored.filter((s) => s.score >= 40);
  const peopleAtRisk = exposed.reduce((sum, s) => sum + s.loc.population, 0);
  const ralchham = LOCATIONS[0]!;
  const ralchhamFlood = riskFor(ralchham, "flash_flood", scenario);

  const trendData = ENV_TREND.map((d) => ({ ...d, soil: Math.min(98, d.soil + (scenario ? 8 : 0)) }));

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label={`Flash-flood risk · ${topFlood.name}`}
          value={maxFlood}
          tone="flood"
          sub={<Velocity value={riskFor(topFlood, "flash_flood", scenario).velocity} />}
          icon={<CloudRain className="h-5 w-5 text-flood" />}
        />
        <KpiCard
          label={`Landslide risk · ${topLandslide.name}`}
          value={maxLandslide}
          tone="landslide"
          sub={<Velocity value={riskFor(topLandslide, "landslide", scenario).velocity} />}
          icon={<Mountain className="h-5 w-5 text-landslide" />}
        />
        <KpiCard
          label="People in risk zones"
          value={peopleAtRisk.toLocaleString()}
          tone="moderate"
          sub={`${exposed.length} locations exposed`}
          icon={<Users className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="Active alerts"
          value={ALERTS.length}
          tone="critical"
          sub="1 critical · 2 high · 1 moderate"
          icon={<Bell className="h-5 w-5 text-critical" />}
        />
      </div>

      {/* Map + priority queue */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="District risk map"
          description="Dominant hazard per location · click a village for details"
          className="xl:col-span-2"
          bodyClassName="p-0"
        >
          <div className="h-[430px] overflow-hidden rounded-b-xl">
            <HsMap name="overview" onSelect={setSelected} />
          </div>
        </Panel>

        <Panel title="Authority priority queue" description="Where attention is needed first">
          <ol className="space-y-2.5">
            {priority.slice(0, 5).map((s, i) => (
              <li
                key={s.loc.id}
                className="rounded-lg border p-2.5 transition-colors hover:bg-accent/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-[11px] font-bold text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="truncate text-sm font-semibold">{s.loc.name}</span>
                  </div>
                  <RiskBadge level={s.level} score={s.score} />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 pl-7">
                  <span
                    className={
                      s.hazard === "flash_flood"
                        ? "text-xs font-medium text-flood"
                        : "text-xs font-medium text-landslide"
                    }
                  >
                    {s.hazard === "flash_flood" ? "Flash flood" : "Landslide"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Velocity value={s.velocity} />
                    <Link
                      to="/risk-map"
                      className="rounded-md border px-2 py-0.5 text-[11px] font-semibold text-primary hover:bg-accent"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      {/* Trend + summaries */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Risk trend — Ralchham flash flood"
          description="Observed vs projected risk score"
          className="xl:col-span-2"
        >
          <RiskTrendChart scenario={scenario} height={240} />
          <p className="mt-2 text-xs text-muted-foreground">
            Current risk <span className="font-semibold text-foreground">{ralchhamFlood.score}</span>{" "}
            · rising <Velocity value={ralchhamFlood.velocity} className="mx-1" /> · projected peak
            around 17:30 IST
          </p>
        </Panel>

        <div className="space-y-4">
          <Panel title="Environmental & soil state" description="Ralchham · latest estimate">
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-muted-foreground">Estimated soil saturation</span>
                  <span className="font-semibold tabular-nums">{soilFor(ralchham, scenario)}%</span>
                </div>
                <ScoreBar score={soilFor(ralchham, scenario)} />
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted/60 p-2">
                  <dt className="text-muted-foreground">SMAP soil moisture</dt>
                  <dd className="font-semibold tabular-nums">{ralchham.smap} m³/m³</dd>
                </div>
                <div className="rounded-lg bg-muted/60 p-2">
                  <dt className="text-muted-foreground">Rain since observation</dt>
                  <dd className="font-semibold tabular-nums">{ralchham.rain6h} mm / 6 h</dd>
                </div>
                <div className="rounded-lg bg-muted/60 p-2">
                  <dt className="text-muted-foreground">Ksat</dt>
                  <dd className="font-semibold tabular-nums">{ralchham.ksat} mm/hr</dd>
                </div>
                <div className="rounded-lg bg-muted/60 p-2">
                  <dt className="text-muted-foreground">Hydro indicator</dt>
                  <dd className="font-semibold">{ralchham.hydro}</dd>
                </div>
              </dl>
            </div>
          </Panel>

          <Panel title="Affected area summary">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-muted/60 p-2">
                <p className="text-muted-foreground">Villages exposed</p>
                <p className="text-base font-bold">{exposed.length}</p>
              </div>
              <div className="rounded-lg bg-muted/60 p-2">
                <p className="text-muted-foreground">People at risk</p>
                <p className="text-base font-bold">{peopleAtRisk.toLocaleString()}</p>
              </div>
              <div className="rounded-lg bg-muted/60 p-2">
                <p className="text-muted-foreground">Roads affected</p>
                <p className="text-base font-bold">1 segment</p>
              </div>
              <div className="rounded-lg bg-muted/60 p-2">
                <p className="text-muted-foreground">Infrastructure flagged</p>
                <p className="text-base font-bold">4 assets</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Critical route summary" description="Evacuation route status from Ralchham">
          <ul className="space-y-2">
            {EVAC_ROUTES.map((r) => {
              const status = routeStatus(r, scenario);
              const tone =
                status === "RECOMMENDED"
                  ? "text-safe"
                  : status === "LIMITED"
                    ? "text-high"
                    : "text-critical";
              return (
                <li key={r.id} className="flex items-center justify-between rounded-lg border p-2.5">
                  <div className="flex items-center gap-2">
                    <RouteIcon className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-semibold">{r.label} → {r.dest}</p>
                      <p className="text-xs text-muted-foreground">{r.distance}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${tone}`}>{status}</span>
                </li>
              );
            })}
          </ul>
          <Link
            to="/evacuation-routing"
            className="mt-3 inline-block text-xs font-semibold text-primary hover:underline"
          >
            Open evacuation routing →
          </Link>
        </Panel>

        <Panel title="Environmental trend" description="Rainfall and soil saturation · last 12 h">
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="soilFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} interval={2} />
                <YAxis tick={{ fontSize: 10 }} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area
                  type="monotone"
                  dataKey="soil"
                  name="Soil saturation %"
                  stroke="#2563eb"
                  fill="url(#soilFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="rain"
                  name="Rainfall mm/h"
                  stroke="#0ea5e9"
                  fill="#0ea5e9"
                  fillOpacity={0.15}
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
