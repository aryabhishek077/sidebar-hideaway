import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPinned, Mountain, Route as RouteIcon, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HsMap } from "@/components/hs-map";
import { KpiCard, Panel, RiskBadge, StatusBadge } from "@/components/shared";
import { LOCATIONS, dominantHazard, riskFor } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/affected-areas")({
  head: () => ({
    meta: [
      { title: "Affected Areas — HIMRAKSHA" },
      {
        name: "description",
        content: "Who and what is exposed: villages, population, roads and critical infrastructure.",
      },
      { property: "og:title", content: "Affected Areas — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Exposed villages, population at risk, roads and infrastructure.",
      },
    ],
  }),
  component: AffectedAreas,
});

function AffectedAreas() {
  const { scenario } = useDemo();

  const rows = LOCATIONS.map((l) => {
    const h = dominantHazard(l, scenario);
    const risk = riskFor(l, h, scenario);
    return { loc: l, hazard: h, ...risk, exposed: risk.score >= 40 };
  });
  const exposed = rows.filter((r) => r.exposed);
  const people = exposed.reduce((s, r) => s + r.loc.population, 0);
  const area = exposed.reduce((s, r) => s + r.loc.affectedArea, 0);
  const infraFlagged = exposed.reduce((s, r) => s + r.loc.infrastructure.length, 0);

  const chartData = [...exposed].sort((a, b) => b.score - a.score).map((r) => ({
    name: r.loc.name,
    population: r.loc.population,
    level: r.level,
  }));

  const levelColor = (level: string) =>
    level === "CRITICAL" ? "#dc2626" : level === "HIGH" ? "#ea580c" : "#d97706";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Villages exposed"
          value={exposed.length}
          tone="high"
          sub="of 6 monitored locations"
          icon={<MapPinned className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="People in risk zones"
          value={people.toLocaleString()}
          tone="moderate"
          sub="potentially affected"
          icon={<Users className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="Roads affected"
          value="1 segment"
          tone="critical"
          sub="Sangla–Chitkul road (partial)"
          icon={<RouteIcon className="h-5 w-5 text-critical" />}
        />
        <KpiCard
          label="Exposed area"
          value={`${area.toFixed(1)} km²`}
          tone="flood"
          sub={`${infraFlagged} infrastructure assets in zone`}
          icon={<Mountain className="h-5 w-5 text-flood" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Affected locations" className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Location</th>
                  <th className="py-2 pr-3 font-semibold">Population</th>
                  <th className="py-2 pr-3 font-semibold">Dominant hazard</th>
                  <th className="py-2 pr-3 font-semibold">Risk</th>
                  <th className="py-2 pr-3 font-semibold">Exposed area</th>
                  <th className="py-2 font-semibold">Key assets</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.loc.id}
                    className={`border-b last:border-0 ${r.exposed ? "" : "opacity-50"}`}
                  >
                    <td className="py-2.5 pr-3 font-semibold">{r.loc.name}</td>
                    <td className="py-2.5 pr-3 tabular-nums">
                      {r.loc.population.toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3">
                      {r.hazard === "flash_flood" ? (
                        <span className="text-xs font-semibold text-flood">Flash flood</span>
                      ) : (
                        <span className="text-xs font-semibold text-landslide">Landslide</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <RiskBadge level={r.level} score={r.score} />
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{r.loc.affectedArea} km²</td>
                    <td className="py-2.5 text-xs text-muted-foreground">
                      {r.loc.infrastructure.join(", ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Rows with risk below 40 are monitored but not currently considered exposed.
          </p>
        </Panel>

        <Panel title="Population by risk level">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -14 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} dy={8} />
                <YAxis tick={{ fontSize: 10 }} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="population" radius={[4, 4, 0, 0]}>
                  {chartData.map((d) => (
                    <Cell key={d.name} fill={levelColor(d.level)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Residents within each location's assessed risk zone.
          </p>
        </Panel>
      </div>

      <Panel
        title="Affected-area map"
        description="Exposure zones (risk ≥ 40) with population"
        bodyClassName="p-0"
      >
        <div className="h-[440px] overflow-hidden rounded-b-xl">
          <HsMap name="affected" />
        </div>
      </Panel>

      <p className="text-xs text-muted-foreground">
        Road impact: the Sangla–Chitkul road is partially affected near the river — see{" "}
        <Link to="/evacuation-routing" className="font-semibold text-primary hover:underline">
          evacuation routing
        </Link>
        .
      </p>
    </div>
  );
}
