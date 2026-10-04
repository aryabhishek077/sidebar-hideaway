import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, Ban, CheckCircle2, House } from "lucide-react";
import { HsMap } from "@/components/hs-map";
import { Panel, StatusBadge } from "@/components/shared";
import { EVAC_ROUTES, SHELTERS, routeStatus } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/evacuation-routing")({
  head: () => ({
    meta: [
      { title: "Evacuation Routing — HIMRAKSHA" },
      {
        name: "description",
        content: "Hazard-aware evacuation decision support from Ralchham.",
      },
      { property: "og:title", content: "Evacuation Routing — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Candidate routes, hazard exposure and safe shelters — with honest limitations.",
      },
    ],
  }),
  component: EvacuationRouting,
});

const STATUS_TONE: Record<string, { text: string; icon: typeof CheckCircle2 }> = {
  RECOMMENDED: { text: "text-safe", icon: CheckCircle2 },
  LIMITED: { text: "text-high", icon: AlertTriangle },
  BLOCKED: { text: "text-critical", icon: Ban },
};

function EvacuationRouting() {
  const { scenario } = useDemo();
  const [selected, setSelected] = useState("R1");

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Panel
          title="Route map — Ralchham origin"
          description="Candidate routes, hazard zones and shelters"
          bodyClassName="p-0"
        >
          <div className="h-[520px] overflow-hidden rounded-b-xl">
            <HsMap name="evacuation" selectedRoute={selected} />
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Route options" description="Assessed against current flood exposure">
            <ul className="space-y-3">
              {EVAC_ROUTES.map((r) => {
                const status = routeStatus(r, scenario);
                const tone = STATUS_TONE[status]!;
                const Icon = tone.icon;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(r.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        selected === r.id ? "border-primary bg-accent/50" : "hover:bg-accent/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold">
                          {r.label} — {r.dest}
                        </p>
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${tone.text}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {status === "RECOMMENDED"
                            ? "Recommended"
                            : status === "LIMITED"
                              ? "Limited access"
                              : "Blocked"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {r.distance} {r.time !== "—" && `· ${r.time}`}
                      </p>
                      {r.issues.filter((i) => !i.scenarioOnly || scenario).length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {r.issues
                            .filter((i) => !i.scenarioOnly || scenario)
                            .map((i) => (
                              <li key={i.text} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-high" />
                                {i.text}
                              </li>
                            ))}
                        </ul>
                      )}
                      {status === "RECOMMENDED" && (
                        <p className="mt-2 rounded-md bg-safe/10 px-2 py-1.5 text-[11px] font-medium text-safe">
                          Recommended lower-assessed-risk route — not a guarantee of safety.
                          Conditions change; escort by response teams advised.
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="If no route is viable" bodyClassName="p-4">
            <div className="flex items-start gap-3 rounded-lg border border-critical/30 bg-critical/5 p-3">
              <House className="mt-0.5 h-5 w-5 shrink-0 text-critical" />
              <div>
                <p className="text-sm font-bold text-critical">SHELTER-IN-PLACE</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  If all routes become blocked, move occupants to the strongest part of the building
                  away from the river side, above ground floor, and wait for response teams. Do not
                  attempt to cross flooded sections on foot.
                </p>
              </div>
            </div>
          </Panel>

          <Panel title="Safe shelters">
            <ul className="space-y-2">
              {SHELTERS.map((s) => (
                <li key={s.name} className="flex items-center justify-between rounded-lg border p-2.5">
                  <div>
                    <p className="text-sm font-semibold">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Capacity {s.capacity} · marked on map
                    </p>
                  </div>
                  <StatusBadge status="ACTIVE" />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
