import { Text } from "@react-pdf/renderer";
import { type PDFColumnDef } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme } from "@/common/components/pdf/core/PDFStyles";
import { ConsumptionPeriodRow, ConsumptionReportResponse, TagConsumptionSeries } from "../../../types/consumption-report.types";

const num = (val: number | null | undefined, digits = 2) => (val === null || val === undefined || Number.isNaN(val) ? "-" : val.toFixed(digits));

export interface ConsumptionPdfRow extends ConsumptionPeriodRow {
  openingValue?: number | null;
  closingValue?: number | null;
}

export interface ConsumptionPdfColumnOptions {
  showShare?: boolean;
  showLogs?: boolean;
  showBadQuality?: boolean;
}

export function getTagSummaryPdfColumns(
  unitLabel: string,
  hasPrev: boolean,
  options?: ConsumptionPdfColumnOptions,
): PDFColumnDef<TagConsumptionSeries>[] {
  const showShare = options?.showShare ?? true;
  const showLogs = options?.showLogs ?? true;
  return [
    { accessorKey: "tagName", header: "Tag Name", width: "18%", meta: { align: "left" } },
    { accessorKey: "description", header: "Description", width: "22%", meta: { align: "left" } },
    {
      header: `Total${unitLabel}`,
      width: "14%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontWeight: "bold" }}>{num(row.original.totalConsumption)}</Text>,
    },
    {
      header: "Avg / Period",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{num(row.original.averagePerPeriod)}</Text>,
    },
    {
      header: "Peak",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{num(row.original.peakValue)}</Text>,
    },
    ...(showShare
      ? [
          {
            header: "Share %",
            width: "10%",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: TagConsumptionSeries } }) => <Text>{num(row.original.sharePercent, 1)}%</Text>,
          },
        ]
      : []),
    ...(hasPrev || showLogs
      ? [
          {
            header: hasPrev ? "vs Prev %" : "Logs",
            width: "12%",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: TagConsumptionSeries } }) => (
              <Text>
                {hasPrev
                  ? row.original.changePercent !== null
                    ? `${row.original.changePercent > 0 ? "+" : ""}${num(row.original.changePercent, 1)}%`
                    : "-"
                  : String(row.original.dataPoints)}
              </Text>
            ),
          },
        ]
      : []),
  ];
}

export function getPeriodPdfColumns(report: ConsumptionReportResponse, options?: ConsumptionPdfColumnOptions): PDFColumnDef<ConsumptionPdfRow>[] {
  const showShare = options?.showShare ?? true;
  const showLogs = options?.showLogs ?? true;
  const showBadQuality = options?.showBadQuality ?? true;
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
        <Text style={{ fontWeight: "bold" }}>
          {row.original.label}
          {row.original.targetExceeded && <Text style={{ fontSize: 5.5, color: PDFTheme.destructive }}> [Over]</Text>}
        </Text>
      ),
    },
    ...(isSingleTag
      ? [
          {
            accessorKey: "openingValue" as const,
            header: "Opening",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => (
              <Text style={{ color: PDFTheme.muted }}>{num(row.original.openingValue)}</Text>
            ),
          },
          {
            accessorKey: "closingValue" as const,
            header: "Closing",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => (
              <Text style={{ color: PDFTheme.muted }}>{num(row.original.closingValue)}</Text>
            ),
          },
        ]
      : report.tags.map((t) => ({
          header: t.tagName,
          meta: { align: "right" as const },
          cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => <Text>{num(row.original.tagValues[t.tagName] ?? 0)}</Text>,
        }))),
    {
      header: `Consumption${unitSuffix}`,
      meta: { align: "right" },
      cell: ({ row }) => (
        <Text style={{ fontWeight: "bold", color: row.original.targetExceeded ? PDFTheme.destructive : PDFTheme.foreground }}>
          {num(row.original.totalConsumption)}
        </Text>
      ),
    },
    ...(hasPrev
      ? [
          {
            header: "Previous",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => (
              <Text style={{ color: PDFTheme.muted }}>{num(row.original.previousTotalConsumption)}</Text>
            ),
          },
          {
            header: "Change %",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => {
              const pct = row.original.changePercent;
              return (
                <Text style={{ color: pct === null ? PDFTheme.muted : pct > 0 ? PDFTheme.destructive : PDFTheme.primary }}>
                  {pct === null ? "-" : `${pct > 0 ? "+" : ""}${num(pct, 1)}%`}
                </Text>
              );
            },
          },
        ]
      : []),
    ...(showShare
      ? [
          {
            header: "Share %",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => <Text>{num(row.original.sharePercent, 1)}%</Text>,
          },
        ]
      : []),
    ...(hasCost
      ? [
          {
            header: "Est. Cost",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => <Text>{num(row.original.cost)}</Text>,
          },
        ]
      : []),
    ...(showLogs
      ? [
          {
            header: "Logs",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => (
              <Text style={{ color: PDFTheme.muted }}>{String(row.original.dataPoints)}</Text>
            ),
          },
        ]
      : []),
    ...(showBadQuality
      ? [
          {
            header: "Bad Quality",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPdfRow } }) => (
              <Text style={{ color: row.original.badQualityCount > 0 ? PDFTheme.destructive : PDFTheme.muted }}>
                {String(row.original.badQualityCount)}
              </Text>
            ),
          },
        ]
      : []),
  ];
}
