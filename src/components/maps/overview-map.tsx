import { MapCanvas, River, Roads, Shelters, Villages, RiskZones } from "./shared";
import { useDemo } from "@/lib/demo-context";

export default function OverviewMap({ onSelect }: { onSelect?: (id: string) => void }) {
  const { scenario } = useDemo();
  return (
    <MapCanvas center={[31.42, 78.3]} zoom={11}>
      <RiskZones scenario={scenario} />
      <River />
      <Roads />
      <Shelters />
      <Villages scenario={scenario} onSelect={onSelect} />
    </MapCanvas>
  );
}
