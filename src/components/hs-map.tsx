import { lazy, Suspense, useEffect, useState, type ComponentType } from "react";

/*
 * Client-only map gate. The Leaflet modules below are dynamically imported
 * only after mount so SSR never evaluates them.
 */

const overviewMap = lazy(() => import("@/components/maps/overview-map"));
const riskMap = lazy(() => import("@/components/maps/risk-map"));
const evacuationMap = lazy(() => import("@/components/maps/evacuation-map"));
const affectedMap = lazy(() => import("@/components/maps/affected-map"));
const alertsMap = lazy(() => import("@/components/maps/alerts-map"));
const verificationMap = lazy(() => import("@/components/maps/verification-map"));

const REGISTRY = {
  overview: overviewMap,
  risk: riskMap,
  evacuation: evacuationMap,
  affected: affectedMap,
  alerts: alertsMap,
  verification: verificationMap,
};

export type MapName = keyof typeof REGISTRY;

function MapSkeleton() {
  return (
    <div className="flex h-full min-h-[360px] items-center justify-center rounded-xl border bg-muted text-sm text-muted-foreground">
      Loading map…
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function HsMap({ name, ...props }: { name: MapName } & Record<string, any>) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const Cmp = REGISTRY[name] as ComponentType<Record<string, unknown>>;
  if (!mounted) return <MapSkeleton />;

  return (
    <Suspense fallback={<MapSkeleton />}>
      <Cmp {...props} />
    </Suspense>
  );
}
