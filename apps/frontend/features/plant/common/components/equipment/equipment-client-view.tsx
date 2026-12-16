"use client";
import { useState } from "react";
import EquipmentTableView from "./equipment-table-view";
import EquipmentTreeView from "./equipment-tree-view";

export default function EquipmentClientView() {
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<number | undefined>();
  const [selectedControlModuleId, setSelectedControlModuleId] = useState<number | undefined>();
  return (
    <div className="flex flex-1 min-h-0 gap-2 flex-col-reverse lg:flex-row">
      {/* Details */}
      <div className="h-full flex flex-1 rounded-2xl border bg-card p-6 overflow-hidden">
        <EquipmentTableView equipmentId={selectedEquipmentId} controlModuleId={selectedControlModuleId} />
      </div>

      {/* Tree */}
      <div className="h-full lg:w-66 sm:min-h-0 rounded-2xl border bg-card p-1 sm:p-2 overflow-hidden">
        <EquipmentTreeView
          onEquipmentSelect={(equipment) => {
            setSelectedControlModuleId(undefined);
            setSelectedEquipmentId(equipment.id);
          }}
          onControlModuleSelect={(controlModule) => {
            setSelectedEquipmentId(undefined);
            setSelectedControlModuleId(controlModule.id);
          }}
        />
      </div>
    </div>
  );
}
