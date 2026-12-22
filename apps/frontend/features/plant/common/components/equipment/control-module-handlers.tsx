"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import {
  useCreateBulkControlModule,
  useDeleteBulkControlModule,
  useGetControlModules,
  useUpdateBulkControlModule,
} from "@/features/plant/control-module/hooks/control-module";
import { ControlModuleResponse, ControlModuleType } from "@/features/plant/control-module/types/control-module.types";
import { useGetEquipment } from "@/features/plant/equipment/hooks/use-equipment";
import { ControlModuleColumns } from "./control-module-column";

type Props = {
  equipmentId?: number;
};

export function ControlModuleHandler({ equipmentId }: Props) {
  const [selectedControlModules, setSelectedControlModules] = useState<ControlModuleResponse[]>([]);
  const { data: controlModules } = useGetControlModules();
  const { data: equipments } = useGetEquipment();
  const { mutateAsync: createBulkControlModule } = useCreateBulkControlModule();
  const { mutateAsync: updateBulkControlModule, isPending: isUpdating } = useUpdateBulkControlModule();
  const { mutateAsync: deleteBulkControlModule, isPending: isDeleting } = useDeleteBulkControlModule();

  const filteredControlModules = useMemo(
    () => (controlModules ?? []).filter((module) => !equipmentId || module.equipmentId === equipmentId),
    [controlModules, equipmentId],
  );

  const columns = useMemo(() => ControlModuleColumns(equipments ?? []), [equipments]);
  const handleSave = async (rows: ControlModuleResponse[]) => {
    try {
      const payload = rows.map(({ name, description, controlModuleType, equipmentId }) => ({
        name,
        description,
        controlModuleType,
        equipmentId,
      }));

      const res = await createBulkControlModule(payload);
      toast.success(res.message ?? "Control Modules created successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const handleUpdate = async (rows: ControlModuleResponse[]) => {
    try {
      const ids = rows.map(({ id }) => id);
      const payload = rows.map(({ name, description, controlModuleType, equipmentId }) => ({
        name,
        description,
        controlModuleType,
        equipmentId,
      }));
      const res = await updateBulkControlModule({
        ids,
        controlModules: payload,
      });
      toast.success(res.message ?? "Control Modules updated successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const handleDelete = async (rows: ControlModuleResponse[]) => {
    try {
      const ids = rows.map(({ id }) => id);
      const res = await deleteBulkControlModule(ids);
      toast.success(res.message ?? "Control Modules deleted successfully.");
    } catch (error) {
      showApiError(error);
      throw error;
    }
  };

  const createEmptyRow = (): ControlModuleResponse => ({
    id: 0,
    name: "",
    description: "",
    controlModuleType: ControlModuleType.OTHER,
    equipmentId: equipmentId ?? 0,
    equipmentName: "",
  });

  return {
    data: filteredControlModules,
    columns,
    selectedControlModules,
    setSelectedControlModules,
    handleSave,
    handleUpdate,
    handleDelete,
    createEmptyRow,
    isUpdating,
    isDeleting,
  };
}
