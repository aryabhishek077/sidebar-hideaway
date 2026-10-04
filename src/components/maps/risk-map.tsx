import { MapCanvas, Infra, River, Roads, Shelters, Villages, RiskZones } from "./shared";
import type { Hazard } from "@/lib/demo-data";
import { useDemo } from "@/lib/demo-context";

export default function RiskMap({
  hazard,
  layers,
  selectedId,
  onSelect,
}: {
  hazard: Hazard;
  layers: Record<string, boolean>;
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  const { scenario } = useDemo();
  return (
    <MapCanvas center={[31.41, 78.31]} zoom={11}>
      {layers["zones"] && <RiskZones scenario={scenario} hazard={hazard} />}
      {layers["river"] && <River />}
      {layers["roads"] && <Roads />}
      {layers["shelters"] && <Shelters />}
      {layers["infra"] && <Infra />}
      <Villages scenario={scenario} selectedId={selectedId} onSelect={onSelect} hazard={hazard} />
    </MapCanvas>
  );
}
