import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/common/components/ui/badge";
import { cn } from "@/common/lib/utils";
import { ConsumptionPeriodRow, ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { fmtNum } from "../export/consumption-export.utils";

export interface ConsumptionBreakdownRow extends ConsumptionPeriodRow {
  openingValue?: number | null;
  closingValue?: number | null;
}

export interface ConsumptionColumnOptions {
  showShare?: boolean;
  showLogs?: boolean;
  showBadQuality?: boolean;
}

export function getConsumptionBreakdownColumns(
  report: ConsumptionReportResponse,
  options?: ConsumptionColumnOptions,
): ColumnDef<ConsumptionBreakdownRow>[] {
  const showShare = options?.showShare !== false;
  const showLogs = options?.showLogs !== false;
  const showBadQuality = options?.showBadQuality !== false;
  const isSingleTag = report.tags.length === 1;
  const hasPrev = report.summary.previousTotalConsumption !== null;
  const hasCost = report.costPerUnit !== null;
  const unitSuffix = report.unit ? ` (${report.unit})` : "";

  return [
    {
      accessorKey: "label",
      header: "Period",
      meta: { align: "left" },
      cell: ({ row }) => (
        <span className="font-medium whitespace-nowrap">
          {row.original.label}
          {row.original.targetExceeded && (
            <Badge variant="destructive" className="ml-2 text-[9px] px-1.5 py-0 h-4">
              Over Target
            </Badge>
          )}
        </span>
      ),
    },
    ...(isSingleTag
      ? [
          {
            accessorKey: "openingValue",
            header: "Opening",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className="tabular-nums text-muted-foreground">{fmtNum(row.original.openingValue)}</span>
            ),
          },
          {
            accessorKey: "closingValue",
            header: "Closing",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className="tabular-nums text-muted-foreground">{fmtNum(row.original.closingValue)}</span>
            ),
          },
        ]
      : report.tags.map((t) => ({
          id: t.tagName,
          header: t.tagName,
          meta: { align: "right" as const },
          cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
            <span className="tabular-nums">{fmtNum(row.original.tagValues[t.tagName] ?? 0)}</span>
          ),
        }))),
    {
      accessorKey: "totalConsumption",
      header: `Consumption${unitSuffix}`,
      meta: { align: "right" },
      cell: ({ row }) => (
        <span className={cn("font-semibold tabular-nums", row.original.targetExceeded && "text-destructive")}>
          {fmtNum(row.original.totalConsumption)}
        </span>
      ),
    },
    ...(hasPrev
      ? [
          {
            accessorKey: "previousTotalConsumption",
            header: "Previous",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className="tabular-nums text-muted-foreground">{fmtNum(row.original.previousTotalConsumption)}</span>
            ),
          },
          {
            accessorKey: "changePercent",
            header: "Change %",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => {
              const pct = row.original.changePercent;
              return (
                <span
                  className={cn("font-medium tabular-nums", pct === null ? "text-muted-foreground" : pct > 0 ? "text-destructive" : "text-primary")}
                >
                  {pct === null ? "-" : `${pct > 0 ? "+" : ""}${fmtNum(pct, 1)}%`}
                </span>
              );
            },
          },
        ]
      : []),
    ...(showShare
      ? [
          {
            accessorKey: "sharePercent",
            header: "Share %",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className="tabular-nums">{fmtNum(row.original.sharePercent, 1)}%</span>
            ),
          },
        ]
      : []),
    ...(hasCost
      ? [
          {
            accessorKey: "cost",
            header: "Est. Cost",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => <span className="tabular-nums">{fmtNum(row.original.cost)}</span>,
          },
        ]
      : []),
    ...(showLogs
      ? [
          {
            accessorKey: "dataPoints",
            header: "Logs",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className="tabular-nums text-muted-foreground">{row.original.dataPoints}</span>
            ),
          },
        ]
      : []),
    ...(showBadQuality
      ? [
          {
            accessorKey: "badQualityCount",
            header: "Bad Quality",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionBreakdownRow } }) => (
              <span className={cn("tabular-nums", row.original.badQualityCount > 0 ? "font-medium text-destructive" : "text-muted-foreground")}>
                {row.original.badQualityCount}
              </span>
            ),
          },
        ]
      : []),
  ];
}
