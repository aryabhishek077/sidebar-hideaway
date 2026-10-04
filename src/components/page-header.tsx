import { useRouterState } from "@tanstack/react-router";
import { Bell, CircleCheck } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RiskBadge } from "@/components/shared";
import { ALERTS, LAST_UPDATE, loc, riskFor } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

const PAGES: Record<string, { title: string; desc: string }> = {
  "/": { title: "Overview", desc: "Current situation across the district at a glance" },
  "/disaster-eoc": { title: "Disaster EOC", desc: "Operational command center — what is happening and what to do" },
  "/risk-map": { title: "Risk Map", desc: "Geospatial view of flash-flood and landslide risk" },
  "/risk-analysis": { title: "Risk Analysis", desc: "Why the model considers an area risky" },
  "/affected-areas": { title: "Affected Areas", desc: "Who and what is exposed right now" },
  "/risk-trajectory": { title: "Risk Trajectory", desc: "How risk is evolving — and where it is heading" },
  "/evacuation-routing": { title: "Evacuation Routing", desc: "Hazard-aware evacuation decision support" },
  "/alerts": { title: "Alerts", desc: "Turn risk into action — issue, review and acknowledge alerts" },
  "/predictions": { title: "Predictions", desc: "Model predictions per hazard with key inputs" },
  "/verification": { title: "Verification", desc: "Did predictions match reality? Ground-truth results" },
  "/model-performance": { title: "Model Performance", desc: "Is the model performing reliably?" },
};

export function PageHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { scenario, acknowledged } = useDemo();
  const page = PAGES[pathname] ?? PAGES["/"]!;
  const unacknowledged = ALERTS.filter((a) => !acknowledged.includes(a.id));

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur md:px-6">
      <SidebarTrigger className="shrink-0 rounded-md border bg-card p-2 hover:bg-accent" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-bold leading-tight text-foreground">{page.title}</h1>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">{page.desc}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge className="gap-1.5 bg-safe/15 text-safe hover:bg-safe/15">
          <CircleCheck className="h-3 w-3" /> SYSTEM AVAILABLE
        </Badge>
        <Badge className="bg-primary/15 text-primary hover:bg-primary/15">DEMO MODE</Badge>
        <span className="hidden text-xs text-muted-foreground lg:inline">
          Last data update · {LAST_UPDATE}
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger className="relative rounded-md border bg-card p-2 hover:bg-accent">
            <Bell className="h-4 w-4" />
            {unacknowledged.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-critical px-1 text-[9px] font-bold text-white">
                {unacknowledged.length}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active alerts
            </p>
            {unacknowledged.length === 0 && (
              <p className="px-3 pb-3 text-sm text-muted-foreground">
                All alerts acknowledged.
              </p>
            )}
            {unacknowledged.map((a) => (
              <a
                key={a.id}
                href="/alerts"
                className="flex items-center justify-between gap-2 px-3 py-2 text-sm hover:bg-accent"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{loc(a.locId).name}</span>
                  <span className="block text-xs text-muted-foreground">{a.id} · {a.hazard === "flash_flood" ? "Flash flood" : "Landslide"}</span>
                </span>
                <RiskBadge level={a.severity} />
              </a>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2 rounded-md border bg-card py-1 pl-1 pr-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-primary text-[10px] font-bold text-primary-foreground">
              AK
            </AvatarFallback>
          </Avatar>
          <div className="hidden leading-tight md:block">
            <p className="text-xs font-semibold">Abhishek Kumar</p>
            <p className="text-[10px] text-muted-foreground">District Authority</p>
          </div>
        </div>
      </div>
    </header>
  );
}
