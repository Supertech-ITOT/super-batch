import PlantTab from "@/features/plant/common/components/plant/plant-tab";
import EquipmentClientView from "@/features/plant/common/components/equipment/equipment-client-view";

export default function ControlModulePage() {
  return (
    <div className="flex flex-1 min-h-0 h-full min-w-0 flex-col gap-1 p-1 sm:p-2">
      <div className="shrink-0 max-w-fit">
        <PlantTab />
      </div>
      <EquipmentClientView />
    </div>
  );
}
