import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { ControlModuleResponse, ControlModuleType } from "@/features/plant/control-module/types/control-module.types";
import { EquipmentResponse } from "@/features/plant/equipment/types/equipment.types";
import { toast } from "sonner";

export const ControlModuleColumns = (equipments: EquipmentResponse[]): ColumnDef<ControlModuleResponse>[] => [
  {
    accessorKey: "name",
    header: "Name",
    meta: {
      align: "center",
      inlineEditor: "text",
      required: true,
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description || "-",
    meta: { align: "center", inlineEditor: "text" },
  },
  {
    accessorKey: "controlModuleType",
    header: "Type",
    cell: ({ row }) => toDisplayText(row.original.controlModuleType),
    meta: {
      align: "center",
      inlineEditor: "select",
      required: true,
      options: Object.values(ControlModuleType).map((type) => ({
        label: toDisplayText(type),
        value: type,
      })),
    },
  },
  {
    accessorKey: "equipmentId",
    header: "Equipment",
    cell: ({ row }) => row.original.equipmentName || "-",
    meta: {
      align: "center",
      inlineEditor: "select",
      required: true,
      options: equipments.map((eq) => ({
        label: eq.name,
        value: eq.id,
      })),
    },
  },
];
