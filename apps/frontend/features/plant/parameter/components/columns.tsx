"use client";
import { ColumnDef } from "@tanstack/react-table";
import { ParameterResponse } from "../types/parameter.types";
export const columns: ColumnDef<ParameterResponse>[] = [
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
    header: "Parameter Name",
    meta: {
      align: "left",
    },
  },
  {
    accessorKey: "uom",
    header: "Uom",
    cell: ({ row }) => row.original.uom.symbol,
    meta: {
      align: "center",
    },
  },
];

export default columns;
