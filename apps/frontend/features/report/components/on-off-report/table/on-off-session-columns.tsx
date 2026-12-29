"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/common/components/ui/badge";
import { OnOffSession } from "../../../types/on-off-report.types";
import { formatDateTime, formatDuration } from "../export/on-off-format.utils";

export function getOnOffSessionColumns(): ColumnDef<OnOffSession>[] {
  return [
    {
      accessorKey: "tagName",
      header: "Tag",
      meta: { align: "left" },
    },
    {
      accessorKey: "startTime",
      header: "Start Time (ON / 1)",
      cell: ({ row }) => <span className="whitespace-nowrap text-xs">{formatDateTime(row.original.startTime)}</span>,
      meta: { align: "left" },
    },
    {
      accessorKey: "endTime",
      header: "End Time (OFF / 0)",
      cell: ({ row }) =>
        row.original.running ? (
          <span className="whitespace-nowrap text-xs italic text-muted-foreground">Still running</span>
        ) : (
          <span className="whitespace-nowrap text-xs">{formatDateTime(row.original.endTime)}</span>
        ),
      meta: { align: "left" },
    },
    {
      accessorKey: "durationSeconds",
      header: "Duration",
      cell: ({ row }) => <span className="font-medium whitespace-nowrap">{formatDuration(row.original.durationSeconds)}</span>,
      meta: { align: "right" },
    },
    {
      accessorKey: "running",
      header: "Status",
      cell: ({ row }) => (
        <Badge className={row.original.running ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"}>
          {row.original.statusText || (row.original.running ? "RUNNING" : "COMPLETED")}
        </Badge>
      ),
      meta: { align: "center" },
    },
  ];
}
