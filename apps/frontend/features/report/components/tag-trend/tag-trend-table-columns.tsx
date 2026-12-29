"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/common/components/ui/badge";
import { TagLogEntry } from "../../types/tag-trend.types";
import { formatTrendTimestamp } from "./tag-trend-export.utils";

export function getTagTrendColumns(unitByTagId: Record<number, string>): ColumnDef<TagLogEntry>[] {
  return [
    {
      accessorKey: "tagName",
      header: "Tag",
      cell: ({ row }) => <span className="font-medium text-xs sm:text-sm">{row.original.tagName}</span>,
      meta: { align: "left" },
    },
    {
      accessorKey: "value",
      header: "Value",
      cell: ({ row }) => {
        const unit = unitByTagId[row.original.tagId];
        return (
          <span className="font-semibold tabular-nums">
            {row.original.value}
            {unit ? <span className="ml-1 text-xs font-normal text-muted-foreground">{unit}</span> : null}
          </span>
        );
      },
      meta: { align: "right" },
    },
    {
      accessorKey: "quality",
      header: "Quality",
      cell: ({ row }) => {
        const q = (row.original.quality ?? "UNKNOWN").toUpperCase();
        const badgeClass =
          q === "GOOD"
            ? "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
            : q === "BAD"
              ? "bg-destructive/15 text-destructive border-destructive/30"
              : "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30";
        return (
          <Badge variant="outline" className={badgeClass}>
            {q}
          </Badge>
        );
      },
      meta: { align: "center" },
    },
    {
      accessorKey: "timestamp",
      header: "Timestamp",
      cell: ({ row }) => <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">{formatTrendTimestamp(row.original.timestamp)}</span>,
      meta: { align: "right" },
    },
  ];
}
