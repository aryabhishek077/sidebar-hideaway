import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, CloudRain, Mountain, Users, Route as RouteIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AreaChart,
  Area,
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
  levelOf,
  loc,
  riskFor,
  soilFor,
  routeStatus,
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
        content: "Where is the risk, how high, how fast is it changing, and what to do next.",
      },
et cetera placeholder
    ],
  }),
  component: Overview,
});

function Overview() {
  return <div />;
}
