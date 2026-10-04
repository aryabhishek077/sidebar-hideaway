import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { HsMap } from "@/components/hs-map";
import { HazardToggle, Panel, RiskBadge, ScoreBar, Velocity } from "@/components/shared";
import {
  LOCATIONS,
  dominantHazard,
  levelOf,
  loc,
  riskFor,
  soilFor,
  type Hazard,
} from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export const Route = createFileRoute("/risk-map")({
  head: () => ({
    meta: [
      { title: "Risk Map — HIMRAKSHA" },
      {
        name: "description",
        content:
          "Interactive geospatial view of flash-flood and landslide risk across the district.",
      },
      { property: "og:title", content: "Risk Map — HIMRAKSHA" },
      {
        property: "og:description",
        content: "Layered GIS view: risk zones, villages, rivers, roads, shelters and infrastructure.",
      },
    ],
  }),
  component: RiskMapPage,
});

const LAYER_DEFS = [
  { key: "zones", label: "Risk zones" },
  { key: "river", label: "Rivers / drainage" },
  { key: "roads", label: "Roads" },
  { key: "shelters", label: "Safe shelters" },
  { key: "infra", label: "Critical infrastructure" },
];

function RiskMapPage() {
  const { scenario } = useDemo();
  const [hazard, setHazard] = useState<Hazard>("flash_flood");
  const [selectedId, setSelectedId] = useState("ralchham");
  const [layers, setLayers] = useState<Record<string, boolean>>({
    zones: true,
    river: true,
    roads: true,
    shelters: false,
    infra: false,
  });

  const selected = loc(selectedId);
  const flood = riskFor(selected, "flash_flood", scenario);
  const landslide = riskFor(selected, "landslide", scenario);
  const dominant = dominantHazard(selected, scenario);
  const domRisk = dominant === "flash_flood" ? flood : landslide;

  return (
    <div className="grid gap-4 xl:grid-cols-[230px_1fr_300px]">
      {/* Layer control */}
      <Panel title="Map layers" className="h-fit">
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Hazard
          </p>
          <HazardToggle value={hazard} onChange={setHazard} />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Layers
        </p>
        <div className="space-y-2.5">
          {LAYER_DEFS.map((d) => (
            <div key={d.key} className="flex items-center gap-2">
              <Checkbox
                id={`layer-${d.key}`}
                checked={!!layers[d.key]}
                onCheckedChange={(c) => setLayers((l) => ({ ...l, [d.key]: !!c }))}
              />
              <Label htmlFor={`layer-${d.key}`} className="text-sm font-normal">
                {d.label}
              </Label>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
          Risk zone colors follow the selected hazard. Click any village marker for its details.
        </p>
      </Panel>

      {/* Map */}
      <Panel title="Geospatial risk" description={`${hazard === "flash_flood" ? "Flash-flood" : "Landslide"} risk zones`} bodyClassName="p-0">
        <div className="h-[620px] overflow-hidden rounded-b-xl">
          <HsMap
            name="risk"
            hazard={hazard}
            layers={layers}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
      </Panel>

      {/* Location panel */}
      <Panel title="Location details" className="h-fit">
        <h3 className="text-base font-bold">{selected.name}</h3>
        <p className="text-xs text-muted-foreground">
          {selected.kind === "ward" ? "Ward" : "Village"} · Kinnaur district
        </p>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Flash-flood risk</span>
              <RiskBadge level={flood.level} score={flood.score} />
            </div>
            <ScoreBar score={flood.score} className="mt-2" />
            <p className="mt-1.5 text-xs">
              Velocity <Velocity value={flood.velocity} className="ml-1" />
            </p>
          </div>
          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Landslide risk</span>
              <RiskBadge level={landslide.level} score={landslide.score} />
            </div>
            <ScoreBar score={landslide.score} className="mt-2" />
            <p className="mt-1.5 text-xs">
              Velocity <Velocity value={landslide.velocity} className="ml-1" />
            </p>
          </div>

          <div className="rounded-lg bg-muted/60 p-3 text-xs">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground">
              Current environmental state
            </p>
            <ul className="mt-1.5 space-y-1">
              <li>Soil saturation · {soilFor(selected, scenario)}%</li>
              <li>Rain since observation · {selected.rain6h} mm / 6 h</li>
              <li>Slope · {selected.slope}° · Ksat {selected.ksat} mm/hr</li>
              <li>Hydro indicator · {selected.hydro}</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Nearby infrastructure
            </p>
            <ul className="mt-1.5 space-y-1 text-sm">
              {selected.infrastructure.map((i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {i}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] text-muted-foreground">
            Dominant hazard here:{" "}
            <span className="font-semibold text-foreground">
              {dominant === "flash_flood" ? "Flash flood" : "Landslide"} ({domRisk.level})
            </span>{" "}
            · risk level {levelOf(domRisk.score)}
          </p>
        </div>
      </Panel>
    </div>
  );
}
