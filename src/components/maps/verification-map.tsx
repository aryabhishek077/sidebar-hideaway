import { CircleMarker, Tooltip } from "react-leaflet";
import { MapCanvas, River, Villages } from "./shared";
import { VERIFICATION_EVENTS, loc } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

const STATUS_HEX: Record<string, string> = {
  CONFIRMED_EVENT: "#dc2626",
  CONFIRMED_NON_EVENT: "#2563eb",
  PENDING: "#d97706",
  UNRESOLVED: "#64748b",
};

export default function VerificationMap({ onSelect }: { onSelect?: (id: string) => void }) {
  const { scenario } = useDemo();
  return (
    <MapCanvas center={[31.42, 78.32]} zoom={11}>
      <River />
      <Villages scenario={scenario} onSelect={onSelect} />
      {VERIFICATION_EVENTS.map((e) => (
        <CircleMarker
          key={e.id}
          center={loc(e.locId).coords}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: STATUS_HEX[e.status],
            fillOpacity: 0.95,
          }}
        >
          <Tooltip>
            <span className="text-xs font-semibold">
              {e.id} · {loc(e.locId).name}
            </span>
            <br />
            <span className="text-xs">{e.status.replace(/_/g, " ")}</span>
          </Tooltip>
        </CircleMarker>
      ))}
    </MapCanvas>
  );
}
