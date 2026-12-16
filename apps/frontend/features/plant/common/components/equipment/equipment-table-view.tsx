"use client";

import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { Separator } from "@/common/components/ui/separator";
import { DataTable } from "@/common/components/data-table/data-table";
import { ControlModuleResponse } from "@/features/plant/control-module/types/control-module.types";
import { TagResponse } from "@/features/plant/tag/types/tag.types";
import { ControlModuleHandler } from "./control-module-handlers";
import { TagHandler } from "./tag-handlers";

type Props = {
  equipmentId?: number;
  controlModuleId?: number;
};

type Variant = "controlmodule" | "tag";
export default function EquipmentTableView({ equipmentId, controlModuleId }: Props) {
  const [selectedType, setSelectedType] = useState<Variant>("controlmodule");
  const controlModuleTable = ControlModuleHandler({ equipmentId });
  const tagTable = TagHandler({ controlModuleId });

  useEffect(() => {
    setSelectedType(equipmentId != undefined ? "controlmodule" : "tag");
  }, [equipmentId, controlModuleId]);

  return (
    <div className="flex h-full w-full flex-col gap-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Select
          value={selectedType}
          onValueChange={(value) => {
            if (value === "controlmodule" || value === "tag") {
              setSelectedType(value);
            }
          }}
        >
          <SelectTrigger className="w-54 shadow-none focus:ring-0">
            <SelectValue placeholder="Select Type" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="controlmodule">Control Module</SelectItem>
            <SelectItem value="tag">Tag</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {selectedType === "controlmodule" ? (
        <DataTable<ControlModuleResponse, unknown>
          columns={controlModuleTable.columns}
          data={controlModuleTable.data}
          showPagination={true}
          enableInlineAdd
          enableDelete
          onDeleteSelected={controlModuleTable.handleDelete}
          isDeleting={controlModuleTable.isDeleting}
          compact
          enableSelection
          onSelectionChange={controlModuleTable.setSelectedControlModules}
          enableInlineEdit
          onUpdateRows={controlModuleTable.handleUpdate}
          isUpdating={controlModuleTable.isUpdating}
          createEmptyRow={controlModuleTable.createEmptyRow}
          onSaveNewRows={controlModuleTable.handleSave}
          rowClassName="h-10"
        />
      ) : (
        <DataTable<TagResponse, unknown>
          columns={tagTable.columns}
          data={tagTable.data}
          showPagination={true}
          enableInlineAdd
          enableDelete
          enableSelection
          onSelectionChange={tagTable.setSelectedTags}
          onSaveNewRows={tagTable.handleSave}
          onDeleteSelected={tagTable.handleDelete}
          isDeleting={tagTable.isDeleting}
          enableInlineEdit
          onUpdateRows={tagTable.handleUpdate}
          isUpdating={tagTable.isUpdating}
          createEmptyRow={tagTable.createEmptyRow}
          compact
          rowClassName="h-10"
        />
      )}
    </div>
  );
}
