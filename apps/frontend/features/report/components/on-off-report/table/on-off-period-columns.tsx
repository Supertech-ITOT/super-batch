"use client";

import { ColumnDef } from "@tanstack/react-table";
import { OnOffPeriodRow, OnOffReportResponse } from "../../../types/on-off-report.types";
import { formatDuration } from "../export/on-off-format.utils";

export function getOnOffPeriodColumns(report: OnOffReportResponse): ColumnDef<OnOffPeriodRow>[] {
  const periodColumn: ColumnDef<OnOffPeriodRow> = {
    accessorKey: "label",
    header: "Period",
    cell: ({ row }) => <span className="font-medium whitespace-nowrap">{row.original.label}</span>,
    meta: { align: "left" },
  };

  const tagColumns: ColumnDef<OnOffPeriodRow>[] = report.tags.map((tag) => ({
    id: `tag-${tag.tagId}`,
    header: `${tag.tagName} (hrs)`,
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
    {
      accessorKey: "badQualityCount",
      header: "Bad Quality",
      cell: ({ row }) => (
        <span className={row.original.badQualityCount > 0 ? "font-medium text-destructive tabular-nums" : "text-muted-foreground tabular-nums"}>
          {row.original.badQualityCount}
        </span>
      ),
      meta: { align: "right" },
    },
  ];

  return [periodColumn, ...tagColumns, ...summaryColumns];
}
