import type { ReactNode } from "react";
import { AlertTriangle, CloudRain, Mountain, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { levelOf, type Hazard, type RiskLevel } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

/* ---------- Risk badge ---------- */

const LEVEL_STYLES: Record<RiskLevel, string> = {
  CRITICAL: "bg-critical text-white",
  HIGH: "bg-high text-white",
  MODERATE: "bg-moderate text-foreground",
  LOW: "bg-safe text-white",
};

export function RiskBadge({
  level,
  score,
  className,
}: {
  level: RiskLevel;
  score?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide",
        LEVEL_STYLES[level],
        className,
      )}
    >
      {score !== undefined && <span className="tabular-nums">{score}</span>}
      {level}
    </span>
  );
}

/* ---------- Hazard toggle ---------- */

export function HazardToggle({
  value,
  onChange,
}: {
  value: Hazard;
  onChange: (h: Hazard) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border bg-muted p-0.5">
      <button
        type="button"
        onClick={() => onChange("flash_flood")}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
          value === "flash_flood"
            ? "bg-flood text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <CloudRain className="h-4 w-4" /> Flash Flood
      </button>
      <button
        type="button"
        onClick={() => onChange("landslide")}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
          value === "landslide"
            ? "bg-landslide text-white shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Mountain className="h-4 w-4" /> Landslide
      </button>
    </div>
  );
}

/* ---------- Panel (chart card / section) ---------- */

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-sm", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
          <div>
            {title && <h2 className="text-sm font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ---------- KPI card ---------- */

const TONE_DOT: Record<string, string> = {
  critical: "bg-critical",
  high: "bg-high",
  moderate: "bg-moderate",
  safe: "bg-safe",
  flood: "bg-flood",
  landslide: "bg-landslide",
  primary: "bg-primary",
  neutral: "bg-muted-foreground",
};

export function KpiCard({
  label,
  value,
  sub,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: keyof typeof TONE_DOT;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
      {icon && (
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground",
          )}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", TONE_DOT[tone])} />
          <p className="truncate text-xs font-medium text-muted-foreground">{label}</p>
        </div>
        <p className="text-xl font-bold tabular-nums text-foreground">{value}</p>
        {sub && <p className="truncate text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

/* ---------- Status badge ---------- */

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const style =
    status === "RECOMMENDED" || status === "ACTIVE" || status === "CONFIRMED_EVENT"
      ? "bg-safe/15 text-safe"
      : status === "LIMITED" || status === "TESTING" || status === "PENDING" || status === "STANDBY"
        ? "bg-moderate/25 text-foreground"
        : status === "BLOCKED" || status === "UNRESOLVED"
          ? "bg-critical/15 text-critical"
          : status === "CONFIRMED_NON_EVENT"
            ? "bg-flood/10 text-flood"
            : "bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide",
        style,
        className,
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

/* ---------- Risk velocity ---------- */

export function Velocity({ value, className }: { value: number; className?: string }) {
  const rising = value >= 5;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold tabular-nums",
        rising ? "text-critical" : "text-muted-foreground",
        className,
      )}
    >
      <TrendingUp className={cn("h-3 w-3", !rising && "opacity-50")} />+
      {value.toFixed(1)}/hr
    </span>
  );
}

/* ---------- Score bar ---------- */

export function ScoreBar({ score, className }: { score: number; className?: string }) {
  const level = levelOf(score);
  const color =
    level === "CRITICAL"
      ? "bg-critical"
      : level === "HIGH"
        ? "bg-high"
        : level === "MODERATE"
          ? "bg-moderate"
          : "bg-safe";
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full", color)} style={{ width: `${score}%` }} />
    </div>
  );
}

/* ---------- Demo scenario button ---------- */

export function DemoScenarioButton({ className }: { className?: string }) {
  const { scenario, toggleScenario } = useDemo();
  return (
    <button
      type="button"
      onClick={toggleScenario}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
        scenario
          ? "bg-critical text-white hover:bg-critical/90"
          : "bg-primary text-primary-foreground hover:bg-primary/90",
        className,
      )}
    >
      {scenario ? (
        <>
          <ShieldCheck className="h-4 w-4" /> Reset demo scenario
        </>
      ) : (
        <>
          <Zap className="h-4 w-4" /> Simulate rising flash-flood risk
        </>
      )}
    </button>
  );
}

/* ---------- Page header row (in-page section title) ---------- */

export function PageSectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      <AlertTriangle className="h-3.5 w-3.5 text-primary" /> {children}
    </h3>
  );
}
