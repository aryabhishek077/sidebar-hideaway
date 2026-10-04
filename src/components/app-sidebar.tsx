import { Link, useRouterState } from "@tanstack/react-router";
import { Command, LayoutDashboard, Map, MapPinned, TrendingUp, Route, Bell, Radio, ShieldCheck, Gauge, Activity } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DemoScenarioButton } from "@/components/shared";

const NAV = [
  { title: "Overview", url: "/", icon: LayoutDashboard },
  { title: "Disaster EOC", url: "/disaster-eoc", icon: Radio },
  { title: "Risk Map", url: "/risk-map", icon: Map },
  { title: "Risk Analysis", url: "/risk-analysis", icon: Activity },
  { title: "Affected Areas", url: "/affected-areas", icon: MapPinned },
  { title: "Risk Trajectory", url: "/risk-trajectory", icon: TrendingUp },
  { title: "Evacuation Routing", url: "/evacuation-routing", icon: Route },
  { title: "Alerts", url: "/alerts", icon: Bell },
  { title: "Predictions", url: "/predictions", icon: Command },
  { title: "Verification", url: "/verification", icon: ShieldCheck },
  { title: "Model Performance", url: "/model-performance", icon: Gauge },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
            <ShieldCheck className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-bold tracking-wide text-sidebar-foreground">
              HIMRAKSHA
            </p>
            <p className="truncate text-[10px] text-sidebar-foreground/60">
              Signal → Threat → Action
            </p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Command Center</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => {
                const active =
                  item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link to={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-2 p-3">
        <div className="rounded-lg bg-sidebar-accent/60 p-2.5 group-data-[collapsible=icon]:hidden">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
            Demo Scenario
          </p>
          <DemoScenarioButton />
        </div>
        <div className="flex items-center gap-2.5 rounded-lg p-2 group-data-[collapsible=icon]:hidden">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">
              AK
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-sidebar-foreground">
              Abhishek Kumar
            </p>
            <p className="truncate text-[10px] text-sidebar-foreground/60">District Authority</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
