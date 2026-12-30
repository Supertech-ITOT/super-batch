"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Separator } from "@/common/components/ui/separator";
import { useOpcUaBrowse } from "@/features/acquisition/hooks/use-opcua-browse";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { DataTable } from "@/common/components/data-table/data-table";
import { ControlModuleResponse } from "@/features/plant/control-module/types/control-module.types";
import { TagResponse } from "@/features/plant/tag/types/tag.types";
import { ControlModuleHandler } from "./control-module-handlers";
import { TagHandler } from "./tag-handlers";
import { controlModuleSchema } from "@/features/plant/control-module/schema/control-module-schema";
import { tagSchema } from "@/features/plant/tag/schema/tag-schema";
import DataTableSearch from "@/common/components/data-table/data-table-search";

type Props = {
  equipmentId?: number;
  controlModuleId?: number;
};

type Variant = "controlmodule" | "tag";
export default function EquipmentTableView({ equipmentId, controlModuleId }: Props) {
  const [selectedType, setSelectedType] = useState<Variant>("controlmodule");
  const controlModuleTable = ControlModuleHandler({ equipmentId });
  const tagTable = TagHandler({ controlModuleId, useBrowseNodes: useOpcUaBrowse });

  useEffect(() => {
    setSelectedType(controlModuleId != undefined ? "tag" : "controlmodule");
  }, [equipmentId, controlModuleId]);

  const selectionType = (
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
  );

  return (
    <div className="flex min-h-0 h-full w-full min-w-0 flex-col">
      <div className="flex shrink-0 justify-between flex-wrap gap-2">
        <div className="flex min-w-0 gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border shadow sm:size-28">
            <SlidersHorizontal className="size-8 text-primary sm:size-16" />
          </div>
          <div className="flex min-w-0 flex-col">
            <h1 className="font-bold text-lg uppercase tracking-wider text-primary sm:text-xl">
              {selectedType === "controlmodule" ? "Control Modules" : "Tags"}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {selectedType === "controlmodule"
                ? "Manage control modules associated with equipment."
                : "Manage OPC UA tags and historization settings for control modules."}
            </p>
          </div>
        </div>
      </div>
      <Separator className="my-2 shrink-0" />
      <div className="min-h-0 min-w-0 flex-1">
      {selectedType === "controlmodule" ? (
        <DataTable<ControlModuleResponse, unknown>
          columns={controlModuleTable.columns}
          data={controlModuleTable.data}
          showPagination={true}
          enableInlineAdd
          enableDelete
          onDeleteSelected={controlModuleTable.handleDelete}
          isDeleting={controlModuleTable.isDeleting}
          enableSelection
          onSelectionChange={controlModuleTable.setSelectedControlModules}
          enableInlineEdit
          onUpdateRows={controlModuleTable.handleUpdate}
          isUpdating={controlModuleTable.isUpdating}
          createEmptyRow={controlModuleTable.createEmptyRow}
          onSaveNewRows={controlModuleTable.handleSave}
          rowClassName="h-10"
          createValidationSchema={controlModuleSchema}
          updateValidationSchema={controlModuleSchema}
          toolbar={(table) => (
            <div className="flex items-center gap-2 justify-between">
              <DataTableSearch table={table} placeholder="Search control modules..." />
              {selectionType}
            </div>
          )}
          pageSize={15}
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
          rowClassName="h-10"
          createValidationSchema={tagSchema}
          updateValidationSchema={tagSchema}
          checkboxDialog={tagTable.checkboxDialog}
          toolbar={(table) => (
            <div className="flex items-center gap-2 justify-between">
              <DataTableSearch table={table} placeholder="Search tags..." />
              {selectionType}
            </div>
          )}
          pageSize={15}
        />
      )}
      </div>
    </div>
  );
}
