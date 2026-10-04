import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Siren } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HsMap } from "@/components/hs-map";
import { Panel, RiskBadge, Velocity } from "@/components/shared";
import { ALERTS, loc } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts — HIMRAKSHA" },
      {
        name: "description",
        content: "Active alerts with why they were generated and recommended actions.",
      },
      { property: "og:title", content: "Alerts — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Turn risk into action: review, dispatch and acknowledge alerts.",
      },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const { acknowledged, acknowledge } = useDemo();
  const [selectedId, setSelectedId] = useState(ALERTS[0]!.id);
  const selected = ALERTS.find((a) => a.id === selectedId)!;
  const selectedLoc = loc(selected.locId);
  const isAck = acknowledged.includes(selected.id);

  const grouped = {
    CRITICAL: ALERTS.filter((a) => a.severity === "CRITICAL"),
    HIGH: ALERTS.filter((a) => a.severity === "HIGH"),
    MODERATE: ALERTS.filter((a) => a.severity === "MODERATE"),
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[340px_1fr]">
      {/* Alert list */}
      <div className="space-y-4">
        {(["CRITICAL", "HIGH", "MODERATE"] as const).map((sev) => (
          <Panel key={sev} title={`${sev.charAt(0) + sev.slice(1).toLowerCase()} alerts`}>
            {grouped[sev].length === 0 && (
              <p className="text-sm text-muted-foreground">No alerts at this level.</p>
            )}
            <ul className="space-y-2">
              {grouped[sev].map((a) => {
                const ack = acknowledged.includes(a.id);
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(a.id)}
                      className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                        selectedId === a.id ? "border-primary bg-accent/50" : "hover:bg-accent/30"
                      } ${ack ? "opacity-60" : ""}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{loc(a.locId).name}</span>
                        <RiskBadge level={a.severity} score={a.riskScore} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {a.id} · {a.hazard === "flash_flood" ? "Flash flood" : "Landslide"} ·{" "}
                        {ack ? "Acknowledged" : "Unacknowledged"}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        ))}
      </div>

      {/* Detail */}
      <div className="space-y-4">
        <Panel
          title={`Alert detail · ${selected.id}`}
          description={`Generated ${selected.time} · DEMO / SIMULATED`}
          actions={
            isAck ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-safe/10 px-3 py-1.5 text-xs font-bold text-safe">
                <CheckCircle2 className="h-4 w-4" /> Acknowledged
              </span>
            ) : (
              <Button size="sm" onClick={() => acknowledge(selected.id)}>
                <Siren className="mr-1.5 h-4 w-4" /> Acknowledge alert
              </Button>
            )
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Hazard</p>
                  <p
                    className={`font-semibold ${selected.hazard === "flash_flood" ? "text-flood" : "text-landslide"}`}
                  >
                    {selected.hazard === "flash_flood" ? "Flash flood" : "Landslide"}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-semibold">{selectedLoc.name}</p>
                </div>
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Risk score</p>
                  <p className="font-semibold tabular-nums">{selected.riskScore}</p>
                </div>
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs text-muted-foreground">Risk velocity</p>
                  <Velocity value={selected.velocity} />
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Why this alert was generated
                </p>
                <p className="mt-1.5 text-sm">{selected.why}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Key contributing factors
                </p>
                <ul className="mt-2 space-y-1.5">
                  {selected.factors.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-high" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-primary/40 bg-primary/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Recommended actions
                </p>
                <ol className="mt-2 space-y-1.5">
                  {selected.actions.map((a, i) => (
                    <li key={a} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-primary text-[10px] font-bold text-primary-foreground">
                        {i + 1}
                      </span>
                      {a}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Alert map" description="Severity-colored alert zones" bodyClassName="p-0">
          <div className="h-[380px] overflow-hidden rounded-b-xl">
            <HsMap name="alerts" />
          </div>
        </Panel>
      </div>
    </div>
  );
}
