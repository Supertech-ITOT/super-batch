"use client";

import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { Separator } from "@/common/components/ui/separator";
import { DataTable } from "@/common/components/data-table/data-table";
import { tagColumns } from "./tagColumn";
import { useCreateBulkControlModule, useDeleteBulkControlModule, useGetControlModules } from "@/features/plant/control-module/hooks/control-module";
import { useGetTags } from "@/features/plant/tag/hooks/use-tag";
import { ControlModuleResponse } from "@/features/plant/control-module/types/control-module.types";
import { ControlModuleType } from "@/features/plant/control-module/types/control-module.types";
import { ControlModuleColumns } from "./controlModuleColumn";
import { useGetEquipment } from "@/features/plant/equipment/hooks/use-equipment";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import { useMemo } from "react";

type Prop = {
  equipmentId?: number;
  controlModuleId?: number;
};
export default function EquipmentTableView({ equipmentId, controlModuleId }: Prop) {
  const { data: controlModules, isLoading: controlModulesLoading } = useGetControlModules();
  const { data: tags, isLoading: tagsIsLoading } = useGetTags();
  const { data: equipments, isLoading: equipmentsIsLoading } = useGetEquipment();
  const [selectedType, setSelectedType] = useState<string>("controlmodule");
  const { mutateAsync: createBulkControlModule, isPending: isCreating } = useCreateBulkControlModule();
  const filteredControlModule = useMemo(
    () => (equipmentId ? (controlModules ?? []).filter((controlModule) => controlModule.equipmentId === equipmentId) : (controlModules ?? [])),
    [controlModules, equipmentId],
  );

  const filteredTags = useMemo(
    () => (controlModuleId ? (tags ?? []).filter((tag) => tag.controlModuleId === controlModuleId) : (tags ?? [])),
    [tags, controlModuleId],
  );

  const controlModuleColumns = useMemo(() => ControlModuleColumns(equipments ?? []), [equipments]);
  const [selectedControlModules, setSelectedControlModules] = useState<ControlModuleResponse[]>([]);
  const { mutateAsync: deleteBulkControlModule, isPending: isDeleting } = useDeleteBulkControlModule();
  const loading = controlModulesLoading || tagsIsLoading || equipmentsIsLoading || isCreating;

  const handleSaveControlModules = async (rows: ControlModuleResponse[]) => {
    try {
      const payload = rows.map(({ name, description, controlModuleType, equipmentId }) => ({
        name,
        description,
        controlModuleType,
        equipmentId,
      }));

      const res = await createBulkControlModule(payload);
      toast.success(res.message ?? "Control Module created successfully.");
    } catch (error) {
      showApiError(error);
    }
  };

  const handleDeleteControlModules = async () => {
    if (!selectedControlModules.length) return;

    try {
      const ids = selectedControlModules.map((item) => item.id);

      const res = await deleteBulkControlModule(ids);

      toast.success(res.message ?? "Control Modules deleted successfully.");

      setSelectedControlModules([]);
    } catch (error) {
      showApiError(error);
    }
  };

  return (
    <>
      <div className="flex h-full w-full flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Select value={selectedType} onValueChange={setSelectedType}>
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
            columns={controlModuleColumns}
            data={filteredControlModule}
            showPagination={false}
            enableInlineAdd
            compact
            enableSelection
            onSelectionChange={setSelectedControlModules}
            createEmptyRow={() => ({
              id: 0,
              name: "",
              description: "",
              controlModuleType: ControlModuleType.OTHER,
              equipmentId: equipmentId ?? 0,
              equipmentName: "",
            })}
            onSaveNewRows={handleSaveControlModules}
          />
        ) : (
          <DataTable columns={tagColumns} data={filteredTags ?? []} showPagination={false} />
        )}
      </div>
    </>
  );
}
