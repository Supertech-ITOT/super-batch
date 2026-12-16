"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/common/components/ui/checkbox";

export function getSelectionColumn<TData>(): ColumnDef<TData> {
  return {
    id: "select",
    size: 36,
    minSize: 36,
    maxSize: 36,
    header: ({ table }) => (
      <Checkbox
        className="size-4 shrink-0"
        checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && "indeterminate")}
        onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
        aria-label="Select all rows"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        className="size-4 shrink-0"
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    meta: {
      align: "center",
    },
  };
}
