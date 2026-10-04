import { Circle, Tooltip } from "react-leaflet";
import { MapCanvas, LEVEL_HEX, River, Villages } from "./shared";
import { ALERTS, loc } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export default function AlertsMap({ onSelect }: { onSelect?: (id: string) => void }) {
  const { scenario } = useDemo();
  return (
    <MapCanvas center={[31.41, 78.31]} zoom={11}>
      <River />
      <Villages scenario={scenario} onSelect={onSelect} />
      {ALERTS.map((a) => {
        const l = loc(a.locId);
        const color = LEVEL_HEX[a.severity];
        return (
          <Circle
            key={a.id}
            center={l.coords}
            radius={850}
            pathOptions={{ color, fillColor: color, fillOpacity: 0.2, weight: 2 }}
          >
            <Tooltip>
              <span className="text-xs font-semibold">
                {a.id} · {l.name}
              </span>
              <br />
              <span className="text-xs">
                {a.hazard === "flash_flood" ? "Flash flood" : "Landslide"} · {a.severity}
              </span>
            </Tooltip>
          </Circle>
        );
      })}
    </MapCanvas>
  );
}
