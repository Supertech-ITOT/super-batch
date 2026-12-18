"use client";
import { ColumnDef } from "@tanstack/react-table";
import { TransitionResponse } from "@/features/plant/transition/types/transition.types";

export const columns: ColumnDef<TransitionResponse>[] = [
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
    header: "Transition Name",
    meta: {
      align: "left",
    },
  },
];
export default columns;
