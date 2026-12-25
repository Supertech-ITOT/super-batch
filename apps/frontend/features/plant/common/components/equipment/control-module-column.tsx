import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { ControlModuleResponse, ControlModuleType } from "@/features/plant/control-module/types/control-module.types";
import { EquipmentResponse } from "@/features/plant/equipment/types/equipment.types";

export const ControlModuleColumns = (equipments: EquipmentResponse[]): ColumnDef<ControlModuleResponse>[] => [
  {
    accessorKey: "name",
    header: "Name",

    meta: {
      align: "left",
      inlineEditor: "text",
    },
  },
  {
    accessorKey: "description",
    header: "Description",
    size: 500,
    cell: ({ row }) => {
      const desc = row.original.description;
      return (
        <span className="wrap-break-word whitespace-normal line-clamp-2 leading-5" title={desc}>
          {desc}
        </span>
      );
    },
    meta: {
      align: "left",
      inlineEditor: "text",
    },
  },
  {
    accessorKey: "controlModuleType",
    header: "Type",
    cell: ({ row }) => toDisplayText(row.original.controlModuleType),
    meta: {
      align: "center",
      inlineEditor: "select",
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
      options: equipments.map((eq) => ({
        label: eq.name,
        value: eq.id,
      })),
    },
  },
];
