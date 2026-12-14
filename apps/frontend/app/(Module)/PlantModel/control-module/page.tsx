import EquipmentTableView from "@/features/plant/common/components/equipment/equipment-table-view";
import EquipmentTreeView from "@/features/plant/common/components/equipment/equipment-tree-view";
import PlantTab from "@/features/plant/common/components/plant/plant-tab";

export default function ControlModulePage() {
  return (
    <div className="flex flex-1 min-h-0 h-full min-w-0 flex-col gap-1 p-1 sm:p-2">
      <div className="shrink-0 max-w-fit">
        <PlantTab />
      </div>
      <div className="flex flex-1 min-h-0 gap-2 flex-col-reverse lg:flex-row">
        {/* Details */}
        <div className="h-full flex flex-1 rounded-2xl border bg-card p-6  overflow-hidden">
          <EquipmentTableView />
        </div>
        {/* Tree */}
        <div className="h-full lg:w-66 sm:min-h-0 rounded-2xl border bg-card p-1 sm:p-2 overflow-hidden">
          <EquipmentTreeView />
        </div>
      </div>
    </div>
  );
}
