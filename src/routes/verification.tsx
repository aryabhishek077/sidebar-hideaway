import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ClipboardCheck, CircleX, HelpCircle, ShieldCheck } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HsMap } from "@/components/hs-map";
import { KpiCard, Panel, StatusBadge } from "@/components/shared";
import {
  CONFUSION,
  RELIABILITY,
  VERIFICATION_EVENTS,
  VERIFICATION_SUMMARY,
  loc,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/verification")({
  head: () => ({
    meta: [
      { title: "Verification — HIMRAKSHA" },
      {
        name: "description",
        content: "Did predictions match reality? Ground-truth verification results.",
      },
      { property: "og:title", content: "Verification — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Confirmed events, false alarms, missed events and calibration quality.",
      },
    ],
  }),
  component: Verification,
});

function Verification() {
  const v = VERIFICATION_SUMMARY;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <KpiCard
          label="Events verified"
          value={v.total}
          tone="neutral"
          sub="Since 1 Jun 2026"
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <KpiCard
          label="Correct predictions"
          value={v.correct}
          tone="safe"
          sub="Confirmed events + non-events"
          icon={<CheckCircle2 className="h-5 w-5 text-safe" />}
        />
        <KpiCard
          label="False alarms"
          value={v.falseAlarms}
          tone="moderate"
          sub="Alert issued, no event"
          icon={<CircleX className="h-5 w-5 text-high" />}
        />
        <KpiCard
          label="Missed events"
          value={v.missed}
          tone="critical"
          sub="Event with no alert"
          icon={<HelpCircle className="h-5 w-5 text-critical" />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Confusion matrix" description="Event-level outcomes · demo data">
          <table className="w-full text-center text-sm">
            <tbody>
              <tr>
                <td />
                <td className="pb-2 text-xs font-semibold text-muted-foreground">
                  Event occurred
                </td>
                <td className="pb-2 text-xs font-semibold text-muted-foreground">No event</td>
              </tr>
              <tr className="border-t">
                <td className="py-2 pr-2 text-left text-xs font-semibold text-muted-foreground">
                  Alert issued
                </td>
                <td className="p-2">
                  <div className="rounded-lg bg-safe/15 p-3">
                    <p className="text-lg font-bold text-safe">{CONFUSION.tp}</p>
                    <p className="text-[10px] text-muted-foreground">True positive</p>
                  </div>
                </td>
                <td className="p-2">
                  <div className="rounded-lg bg-moderate/20 p-3">
                    <p className="text-lg font-bold text-high">{CONFUSION.fp}</p>
                    <p className="text-[10px] text-muted-foreground">False alarm</p>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-2 text-left text-xs font-semibold text-muted-foreground">
                  No alert
                </td>
                <td className="p-2">
                  <div className="rounded-lg bg-critical/10 p-3">
                    <p className="text-lg font-bold text-critical">{CONFUSION.fn}</p>
                    <p className="text-[10px] text-muted-foreground">Missed</p>
                  </div>
                </td>
                <td className="p-2">
                  <div className="rounded-lg bg-flood/10 p-3">
                    <p className="text-lg font-bold text-flood">{CONFUSION.tn}</p>
                    <p className="text-[10px] text-muted-foreground">True negative</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </Panel>

        <Panel
          title="Brier Score"
          description="Evaluates probabilistic predictions · lower is better"
        >
          <div className="flex flex-col items-center justify-center py-2">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-safe/40 bg-safe/10">
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums">{v.brier.toFixed(2)}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Brier
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-center text-xs leading-relaxed text-muted-foreground">
              The Brier Score measures how well calibrated the probabilities are across all verified
              events. It is a model evaluation metric — it does not generate the live risk score.
            </p>
          </div>
        </Panel>

        <Panel title="Reliability" description="Forecast probability vs observed frequency">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RELIABILITY} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="bin"
                  tick={{ fontSize: 10 }}
                  label={{ value: "Forecast prob.", fontSize: 10, position: "insideBottom", offset: -2 }}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <ReferenceLine
                  segment={[
                    { x: "0.1", y: 10 },
                    { x: "0.9", y: 90 },
                  ]}
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line
                  type="monotone"
                  dataKey="observed"
                  name="Observed %"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Verified events map" description="Outcome color per event location" bodyClassName="p-0">
          <div className="h-[360px] overflow-hidden rounded-b-xl">
            <HsMap name="verification" />
          </div>
        </Panel>

        <Panel title="Event verification table">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Event</th>
                  <th className="py-2 pr-3 font-semibold">Location</th>
                  <th className="py-2 pr-3 font-semibold">Predicted</th>
                  <th className="py-2 pr-3 font-semibold">Outcome</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {VERIFICATION_EVENTS.map((e) => (
                  <tr key={e.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-3 font-semibold">
                      {e.id}
                      <span className="block text-[10px] font-normal text-muted-foreground">
                        {e.hazard === "flash_flood" ? "Flash flood" : "Landslide"} · {e.date}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">{loc(e.locId).name}</td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums">{e.predicted}</td>
                    <td className="py-2.5 pr-3 text-xs text-muted-foreground">{e.outcome}</td>
                    <td className="py-2.5">
                      <StatusBadge status={e.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-safe" />
            Ground truth comes from field teams and post-event review. Simulated demo data — not
            live government feeds.
          </p>
        </Panel>
      </div>
    </div>
  );
}
