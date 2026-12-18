"use client";
import { ColumnDef } from "@tanstack/react-table";
import { ActionResponse } from "@/features/plant/action/types/action.types";

export const columns: ColumnDef<ActionResponse>[] = [
  {
    accessorKey: "id",
    header: "ID",
    size: 40,
    minSize: 40,
    maxSize: 40,
    meta: {
      align: "center",
    },
  },

  {
    accessorKey: "name",
    header: "Action Name",
    meta: {
      align: "left",
    },
  },
];
export default columns;
