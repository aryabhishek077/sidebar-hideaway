import { Circle, Polyline, Tooltip } from "react-leaflet";
import { MapCanvas, FLOOD_HEX, LEVEL_HEX, River, Shelters } from "./shared";
import { EVAC_ROUTES, FLOOD_ZONES, loc, routeStatus } from "@/lib/demo-data";

const STATUS_STYLE = {
  RECOMMENDED: { color: "#16a34a", weight: 5 },
  LIMITED: { color: "#d97706", weight: 4 },
  BLOCKED: { color: "#dc2626", weight: 4, dashArray: "2 8" },
} as const;

export default function EvacuationMap({ selectedRoute }: { selectedRoute: string }) {
  return (
    <MapCanvas center={[31.405, 78.32]} zoom={12}>
      <River />
      {FLOOD_ZONES.filter((z) => z.kind === "flood").map((z) => (
        <Circle
          key={z.locId}
          center={loc(z.locId).coords}
          radius={z.radius}
          pathOptions={{
            color: FLOOD_HEX,
            fillColor: FLOOD_HEX,
            fillOpacity: 0.16,
            weight: 1,
            dashArray: "4 4",
          }}
        >
          <Tooltip>
            <span className="text-xs font-semibold">{loc(z.locId).name} — flood zone</span>
          </Tooltip>
        </Circle>
      ))}
      {EVAC_ROUTES.map((r) => {
        const status = routeStatus(r, false);
        const style = STATUS_STYLE[status];
        const selected = selectedRoute === r.id;
        return (
          <Polyline
            key={r.id}
            positions={r.path}
            pathOptions={{
              ...style,
              opacity: selected ? 1 : 0.45,
              weight: selected ? style.weight + 2 : style.weight,
            }}
          >
            <Tooltip sticky>
              <span className="text-xs font-semibold">
                {r.label} → {r.dest} · {status}
              </span>
            </Tooltip>
          </Polyline>
        );
      })}
      {/* Blockage marker for R3 */}
      <TooltipWrapper />
      <Shelters />
      <OriginMarker />
    </MapCanvas>
  );
}

function OriginMarker() {
  const { CircleMarker } = require("react-leaflet") as typeof import("react-leaflet");
  return (
    <CircleMarker
      center={[31.408, 78.328]}
      radius={11}
      pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#0f172a", fillOpacity: 1 }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        <span className="text-xs font-semibold">Origin · Ralchham</span>
      </Tooltip>
    </CircleMarker>
  );
}

function TooltipWrapper() {
  const { CircleMarker } = require("react-leaflet") as typeof import("react-leaflet");
  return (
    <CircleMarker
      center={[31.362, 78.415]}
      radius={6}
      pathOptions={{ color: "#ffffff", weight: 2, fillColor: LEVEL_HEX.CRITICAL, fillOpacity: 1 }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        <span className="text-xs font-semibold">Road blocked</span>
        <br />
        <span className="text-xs">Landslide debris at 4.1 km marker</span>
      </Tooltip>
    </CircleMarker>
  );
}
