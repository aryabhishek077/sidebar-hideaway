import { createFileRoute } from "@tanstack/react-router";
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
import { KpiCard, Panel, StatusBadge } from "@/components/shared";
import {
  BRIER_TREND,
  MODELS,
  MODEL_UPDATES,
  PR_CURVE,
  ROC_CURVE,
} from "@/lib/demo-data";

export const Route = createFileRoute("/model-performance")({
  head: () => ({
    meta: [
      { title: "Model Performance — HIMRAKSHA" },
      {
        name: "description",
        content: "Is the model performing reliably? Metrics, curves and update history.",
      },
      { property: "og:title", content: "Model Performance — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Accuracy, ROC, precision-recall and calibration of the active model.",
      },
    ],
  }),
  component: ModelPerformance,
});

function ModelPerformance() {
  const active = MODELS.find((m) => m.status === "ACTIVE")!;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3 xl:grid-cols-6">
        <KpiCard label="Accuracy" value={active.accuracy.toFixed(2)} tone="safe" />
        <KpiCard label="Precision" value={active.precision.toFixed(2)} tone="safe" />
        <KpiCard label="Recall" value={active.recall.toFixed(2)} tone="safe" />
        <KpiCard label="F1 score" value={active.f1.toFixed(2)} tone="safe" />
        <KpiCard label="AUC" value={active.auc.toFixed(2)} tone="flood" />
        <KpiCard label="Brier Score" value={active.brier.toFixed(2)} tone="flood" sub="Lower is better" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="ROC Curve" description="Active model · XGBoost">
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ROC_CURVE} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="fpr"
                  tick={{ fontSize: 10 }}
                  label={{ value: "False positive rate", fontSize: 10, position: "insideBottom", offset: -2 }}
                />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 1]} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line
                  type="monotone"
                  dataKey="tpr"
                  name="True positive rate"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Precision–Recall Curve" description="Active model · XGBoost">
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={PR_CURVE} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="recall"
                  tick={{ fontSize: 10 }}
                  label={{ value: "Recall", fontSize: 10, position: "insideBottom", offset: -2 }}
                />
                <YAxis tick={{ fontSize: 10 }} domain={[0.6, 1]} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line
                  type="monotone"
                  dataKey="precision"
                  name="Precision"
                  stroke="#ea580c"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Model comparison" description="Status per candidate model" className="xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Model</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Accuracy</th>
                  <th className="py-2 pr-3 font-semibold">Precision</th>
                  <th className="py-2 pr-3 font-semibold">Recall</th>
                  <th className="py-2 pr-3 font-semibold">F1</th>
                  <th className="py-2 pr-3 font-semibold">AUC</th>
                  <th className="py-2 font-semibold">Brier</th>
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m) => (
                  <tr key={m.name} className="border-b last:border-0">
                    <td className="py-2.5 pr-3 font-semibold">{m.name}</td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{m.accuracy.toFixed(2)}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{m.precision.toFixed(2)}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{m.recall.toFixed(2)}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{m.f1.toFixed(2)}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{m.auc.toFixed(2)}</td>
                    <td className="py-2.5 tabular-nums">{m.brier.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Metrics computed on the held-out verification set of 46 events. DEMO MODE — simulated
            evaluation data, not live retraining.
          </p>
        </Panel>

        <Panel title="Performance over time" description="Brier Score trend · lower is better">
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={BRIER_TREND} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis domain={[0.1, 0.2]} tick={{ fontSize: 10 }} />
                <ReTooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line
                  type="monotone"
                  dataKey="brier"
                  name="Brier Score"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel title="Recent model updates">
        <ul className="space-y-2">
          {MODEL_UPDATES.map((u) => (
            <li key={u} className="flex items-start gap-2 text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {u}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
