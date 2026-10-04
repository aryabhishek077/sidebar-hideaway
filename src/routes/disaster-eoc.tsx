import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Radio, ShieldAlert, Users } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { HsMap } from "@/components/hs-map";
import { KpiCard, Panel, RiskBadge, StatusBadge } from "@/components/shared";
import {
  ALERTS,
  INCIDENT,
  LOCATIONS,
  PRIORITY_ACTIONS,
  TEAMS,
  dominantHazard,
  riskFor,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/disaster-eoc")({
  head: () => ({
    meta: [
      { title: "Disaster EOC — HIMRAKSHA" },
      {
        name: "description",
        content: "Operational command center: active incident, response teams and priority actions.",
      },
      { property: "og:title", content: "Disaster EOC — HIMRAKSHA" },
      {
        property: "og:description",
        content: "What is happening right now and what the authority needs to do.",
      },
    ],
  }),
  component: DisasterEOC,
});

function DisasterEOC() {
  const { scenario, acknowledged } = useDemo();
  const [done, setDone] = useState<number[]>([]);

  const exposed = LOCATIONS.map((l) => {
    const h = dominantHazard(l, scenario);
    const risk = riskFor(l, h, scenario);
    return { loc: l, hazard: h, ...risk };
  }).filter((s) => s.score >= 40);
  const peopleAffected = exposed.reduce((sum, s) => sum + s.loc.population, 0);
  const openAlerts = ALERTS.filter((a) => !acknowledged.includes(a.id));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="People potentially affected"
          value={peopleAffected.toLocaleString()}
          tone="moderate"
          sub={`${exposed.length} locations · Kinnaur district`}
          icon={<Users className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="Critical infrastructure flagged"
          value={4}
          tone="high"
          sub="Sangla bridge · Baspa HEPP · NH-5 · PHC"
          icon={<ShieldAlert className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="Response teams"
          value={TEAMS.length}
          tone="safe"
          sub="3 on site · 1 en route"
          icon={<Radio className="h-5 w-5 text-safe" />}
        />
        <KpiCard
          label="Active alerts"
          value={openAlerts.length}
          tone="critical"
          sub={`${acknowledged.length} acknowledged`}
          icon={<Bell className="h-5 w-5 text-critical" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4">
          <Panel
            title="Active incident"
            actions={<RiskBadge level={INCIDENT.severity} />}
          >
            <div className="space-y-2 text-sm">
              <p className="text-base font-bold">{INCIDENT.name}</p>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Incident ID</dt>
                  <dd className="font-semibold">{INCIDENT.id}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">District</dt>
                  <dd className="font-semibold">{INCIDENT.district}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Started</dt>
                  <dd className="font-semibold">{INCIDENT.started}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-semibold">{INCIDENT.status}</dd>
                </div>
              </dl>
            </div>
          </Panel>

          <Panel title="Priority actions" description="Check off as completed">
            <ul className="space-y-2.5">
              {PRIORITY_ACTIONS.map((a, i) => (
                <li key={a} className="flex items-start gap-2.5">
                  <Checkbox
                    id={`action-${i}`}
                    checked={done.includes(i)}
                    onCheckedChange={(c) =>
                      setDone((d) => (c ? [...d, i] : d.filter((x) => x !== i)))
                    }
                    className="mt-0.5"
                  />
                  <label
                    htmlFor={`action-${i}`}
                    className={`text-sm leading-snug ${done.includes(i) ? "text-muted-foreground line-through" : ""}`}
                  >
                    {a}
                  </label>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Resource deployment">
            <table className="w-full text-sm">
              <tbody>
                {TEAMS.map((t) => (
                  <tr key={t.name} className="border-b last:border-0">
                    <td className="py-2 pr-2 font-medium">{t.name}</td>
                    <td className="py-2 text-right">
                      <StatusBadge status={t.status.startsWith("Deployed") ? "ACTIVE" : t.status.startsWith("En route") ? "PENDING" : "STANDBY"} />
                      <span className="ml-2 text-xs text-muted-foreground">{t.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>

        <div className="space-y-4 xl:col-span-2">
          <Panel
            title="Operational map"
            description="Alert locations over the affected valley"
            bodyClassName="p-0"
          >
            <div className="h-[420px] overflow-hidden rounded-b-xl">
              <HsMap name="alerts" />
            </div>
          </Panel>

          <Panel
            title="Active alerts"
            actions={
              <Link to="/alerts" className="text-xs font-semibold text-primary hover:underline">
                Open alerts →
              </Link>
            }
          >
            <ul className="divide-y">
              {openAlerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {a.id} · {a.hazard === "flash_flood" ? "Flash flood" : "Landslide"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{a.why}</p>
                  </div>
                  <RiskBadge level={a.severity} score={a.riskScore} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
