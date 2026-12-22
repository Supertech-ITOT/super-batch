import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ActiveBatchResponse } from "../type/dashboard.types";
import { formatMinutes } from "@/common/lib/formatMinutes";
import { ProgressValue } from "@/common/components/progress-value";
import { Badge } from "@/common/components/ui/badge";
import { toDisplayText } from "@/common/lib/format-enum";
import { BatchStatusBadgeStyles } from "@/features/batch/types/batch.types";

export const activeBatchColumns: ColumnDef<ActiveBatchResponse>[] = [
  {
    accessorKey: "batchNo",
    header: "Batch No.",
    size: 95,
    meta: { align: "left" },
    cell: ({ row }) => <span className="whitespace-nowrap font-semibold">{row.original.batchNo}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    size: 105,
    meta: { align: "center" },
    cell: ({ row }) => {
      const status = row.original.status;

      return (
        <Badge variant="outline" className={BatchStatusBadgeStyles[status as keyof typeof BatchStatusBadgeStyles]}>
          {toDisplayText(status)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "product",
    header: "Product",
    meta: { align: "left" },
    cell: ({ row }) => (
      <span className="block truncate font-medium" title={row.original.product}>
        {row.original.product}
      </span>
    ),
  },
  {
    accessorKey: "unit",
    header: "Unit",
    size: 95,
    meta: { align: "center" },
    cell: ({ row }) => (
      <span className="block truncate" title={row.original.unit}>
        {row.original.unit}
      </span>
    ),
  },
  {
    accessorKey: "progress",
    header: "Progress",
    size: 140,
    meta: { align: "center" },
    cell: ({ row }) => <ProgressValue value={row.original.progress} />,
  },
  {
    accessorKey: "cycleTime",
    header: "Cycle Time",
    size: 90,
    meta: { align: "center" },
    cell: ({ row }) => <span className="whitespace-nowrap font-medium">{formatMinutes(row.original.cycleTime)}</span>,
  },
  {
    accessorKey: "stdTime",
    header: "Std Time",
    size: 90,
    meta: { align: "center" },
    cell: ({ row }) => <span className="whitespace-nowrap font-medium">{formatMinutes(row.original.stdTime)}</span>,
  },
  {
    accessorKey: "startedAt",
    header: "Started At",
    size: 105,
    meta: { align: "center" },
    cell: ({ row }) => {
      const value = row.original.startedAt;
      if (!value) return "-";
      const date = new Date(value);
      return (
        <div className="flex flex-col items-center leading-tight">
          <span className="whitespace-nowrap text-[11px] font-medium">{format(date, "dd MMM yyyy")}</span>
          <span className="whitespace-nowrap text-[10px] text-muted-foreground">{format(date, "hh:mm a")}</span>
        </div>
      );
    },
  },
];
