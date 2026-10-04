/*
 * Shared Leaflet building blocks. This module is only imported from
 * client-side map components (loaded after mount) — never during SSR.
 */
import { MapContainer, TileLayer, Circle, CircleMarker, Polyline, Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { ReactNode } from "react";
import {
  FLOOD_ZONES,
  INFRA,
  LOCATIONS,
  RIVER_PATH,
  ROAD_PATH,
  SHELTERS,
  dominantHazard,
  loc,
  riskFor,
  type Hazard,
} from "@/lib/demo-data";

export const LEVEL_HEX: Record<string, string> = {
  CRITICAL: "#dc2626",
  HIGH: "#ea580c",
  MODERATE: "#d97706",
  LOW: "#16a34a",
};

export const FLOOD_HEX = "#2563eb";
export const LANDSLIDE_HEX = "#b45309";
export const SAFE_HEX = "#16a34a";

export function hazardHex(hazard: Hazard) {
  return hazard === "flash_flood" ? FLOOD_HEX : LANDSLIDE_HEX;
}

export function MapCanvas({
  center,
  zoom = 11,
  children,
  className = "h-full w-full",
}: {
  center: [number, number];
  zoom?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      minZoom={9}
      maxZoom={15}
      scrollWheelZoom
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics"
      />
      {children}
    </MapContainer>
  );
}

export function River() {
  return (
    <Polyline positions={RIVER_PATH} pathOptions={{ color: "#38bdf8", weight: 4, opacity: 0.85 }}>
      <Tooltip sticky>Baspa River</Tooltip>
    </Polyline>
  );
}

export function Roads() {
  return (
    <Polyline
      positions={ROAD_PATH}
      pathOptions={{ color: "#e2e8f0", weight: 3, opacity: 0.8, dashArray: "6 6" }}
    >
      <Tooltip sticky>Sangla–Chitkul road</Tooltip>
    </Polyline>
  );
}

export function Villages({
  scenario,
  selectedId,
  onSelect,
  hazard,
}: {
  scenario: boolean;
  selectedId?: string | undefined;
  onSelect?: ((id: string) => void) | undefined;
  /** Pin marker color to one hazard; defaults to each village's dominant hazard. */
  hazard?: Hazard | undefined;
}) {
  return (
    <>
      {LOCATIONS.map((l) => {
        const h = hazard ?? dominantHazard(l, scenario);
        const risk = riskFor(l, h, scenario);
        const color = LEVEL_HEX[risk.level];
        const selected = selectedId === l.id;
        return (
          <CircleMarker
            key={l.id}
            center={l.coords}
            radius={selected ? 10 : 7}
            pathOptions={{
              color: selected ? "#ffffff" : color,
              weight: selected ? 4 : 2,
              fillColor: color,
              fillOpacity: 0.95,
            }}
            eventHandlers={{ click: () => onSelect?.(l.id) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>
              <span className="text-xs font-semibold">{l.name}</span>
              <br />
              <span className="text-xs">
                {h === "flash_flood" ? "Flash flood" : "Landslide"} risk {risk.score} · {risk.level}
              </span>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}

export function RiskZones({
  scenario,
  hazard,
}: {
  scenario: boolean;
  /** Which hazard's zones to draw; both when omitted. */
  hazard?: Hazard;
}) {
  return (
    <>
      {FLOOD_ZONES.map((z) => {
        if (hazard && z.kind !== hazard) return null;
        const l = loc(z.locId);
        const risk = riskFor(l, z.kind === "flood" ? "flash_flood" : "landslide", scenario);
        const fill = z.kind === "flood" ? FLOOD_HEX : LANDSLIDE_HEX;
        return (
          <Circle
            key={z.locId + z.kind}
            center={l.coords}
            radius={z.radius * (scenario ? 1.2 : 1)}
            pathOptions={{
              color: fill,
              fillColor: fill,
              fillOpacity: 0.18,
              weight: 1.5,
              dashArray: "4 4",
            }}
          >
            <Tooltip>
              <span className="text-xs font-semibold">{l.name}</span>
              <br />
              <span className="text-xs">
                {z.kind === "flood" ? "Flash-flood" : "Landslide"} risk {risk.score} · {risk.level}
              </span>
            </Tooltip>
          </Circle>
        );
      })}
    </>
  );
}

const shelterIcon = L.divIcon({
  className: "",
  html: `<div style="width:24px;height:24px;background:#16a34a;border:2px solid #ffffff;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,.5)">+</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export function Shelters() {
  return (
    <>
      {SHELTERS.map((s) => (
        <Marker key={s.name} position={s.coords} icon={shelterIcon}>
          <Tooltip direction="top" offset={[0, -10]}>
            <span className="text-xs font-semibold">{s.name}</span>
            <br />
            <span className="text-xs">Safe shelter · capacity {s.capacity}</span>
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}

const infraIcon = L.divIcon({
  className: "",
  html: `<div style="width:18px;height:18px;background:#f59e0b;border:2px solid #ffffff;border-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.5)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export function Infra() {
  return (
    <>
      {INFRA.map((i) => (
        <Marker key={i.name} position={i.coords} icon={infraIcon}>
          <Tooltip direction="top" offset={[0, -8]}>
            <span className="text-xs font-semibold">{i.name}</span>
            <br />
            <span className="text-xs">Critical infrastructure · {i.note}</span>
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}
