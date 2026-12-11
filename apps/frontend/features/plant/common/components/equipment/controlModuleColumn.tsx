"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toDisplayText } from "@/common/lib/format-enum";
import { ControlModuleResponse } from "@/features/plant/control-module/types/control-module.types";

export const controlModuleColumns: ColumnDef<ControlModuleResponse>[] = [
  {
    accessorKey: "name",
    header: "Name",
    meta: { align: "center" },
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description || "-",
    meta: { align: "center" },
  },
  {
    accessorKey: "controlModuleType",
    header: "Type",
    cell: ({ row }) => toDisplayText(row.original.controlModuleType),
    meta: { align: "center" },
  },
  {
    accessorKey: "equipmentName",
    header: "Equipment",
    meta: { align: "center" },
  },
];
