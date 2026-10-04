import { Circle, Tooltip } from "react-leaflet";
import { MapCanvas, FLOOD_HEX, LANDSLIDE_HEX, River, Roads, Villages } from "./shared";
import { useDemo } from "@/lib/demo-context";
import { FLOOD_ZONES, loc, riskFor } from "@/lib/demo-data";

export default function AffectedMap({ onSelect }: { onSelect?: (id: string) => void }) {
  const { scenario } = useDemo();
  return (
    <MapCanvas center={[31.42, 78.31]} zoom={11}>
      <River />
      <Roads />
      {FLOOD_ZONES.map((z) => {
        const l = loc(z.locId);
        const risk = riskFor(l, z.kind === "flood" ? "flash_flood" : "landslide", scenario);
        const exposed = risk.score >= 40;
        if (!exposed) return null;
        const fill = z.kind === "flood" ? FLOOD_HEX : LANDSLIDE_HEX;
        return (
          <Circle
            key={z.locId + z.kind}
            center={l.coords}
            radius={z.radius * 1.15}
            pathOptions={{ color: fill, fillColor: fill, fillOpacity: 0.22, weight: 1 }}
          >
            <Tooltip>
              <span className="text-xs font-semibold">{l.name}</span>
              <br />
              <span className="text-xs">
                {l.population} residents · {l.affectedArea} km² exposed
              </span>
            </Tooltip>
          </Circle>
        );
      })}
      <Villages scenario={scenario} onSelect={onSelect} />
    </MapCanvas>
  );
}
