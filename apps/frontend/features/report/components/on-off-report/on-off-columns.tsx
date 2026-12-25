"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/common/components/ui/badge";
import { OnOffPeriodRow, OnOffReportResponse, OnOffSession } from "../../types/on-off-report.types";
import { formatDateTime, formatDuration } from "./on-off-format.utils";

export function getOnOffPeriodColumns(report: OnOffReportResponse): ColumnDef<OnOffPeriodRow>[] {
  const periodColumn: ColumnDef<OnOffPeriodRow> = {
    accessorKey: "label",
    header: "Period",
    cell: ({ row }) => <span className="font-medium whitespace-nowrap">{row.original.label}</span>,
    meta: { align: "left" },
  };

  const tagColumns: ColumnDef<OnOffPeriodRow>[] = report.tags.map((tag) => ({
    id: `tag-${tag.tagId}`,
    header: `${tag.name} (hrs)`,
    accessorFn: (row) => row.tagRunHours[tag.tagName] ?? 0,
    cell: ({ getValue }) => Number(getValue() ?? 0).toFixed(2),
    meta: { align: "right" },
  }));

  const summaryColumns: ColumnDef<OnOffPeriodRow>[] = [
    {
      accessorKey: "totalRunSeconds",
      header: "Total Runtime",
      cell: ({ row }) => <span className="whitespace-nowrap">{formatDuration(row.original.totalRunSeconds)}</span>,
      meta: { align: "right" },
    },
    {
      accessorKey: "startCount",
      header: "Starts",
      meta: { align: "right" },
    },
    {
      accessorKey: "dataPoints",
      header: "Logs",
      meta: { align: "right" },
    },
  ];

  return [periodColumn, ...tagColumns, ...summaryColumns];
}

export function getOnOffSessionColumns(): ColumnDef<OnOffSession>[] {
  return [
    {
      accessorKey: "name",
      header: "Tag",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-sm">{row.original.name}</div>
          <div className="text-xs text-muted-foreground">{row.original.tagName}</div>
        </div>
      ),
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
          {row.original.running ? "RUNNING" : "COMPLETED"}
        </Badge>
      ),
      meta: { align: "center" },
    },
  ];
}
