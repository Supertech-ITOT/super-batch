import { Text } from "@react-pdf/renderer";
import { type PDFColumnDef } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme } from "@/common/components/pdf/core/PDFStyles";
import { ConsumptionPeriodRow, TagConsumptionSeries } from "../../../types/consumption-report.types";

const num = (val: number | null | undefined, digits = 2) => (val === null || val === undefined || Number.isNaN(val) ? "-" : val.toFixed(digits));

export function getTagSummaryPdfColumns(unitLabel: string, hasPrev: boolean): PDFColumnDef<TagConsumptionSeries>[] {
  return [
    { accessorKey: "tagName", header: "Tag Name", width: "18%", meta: { align: "left" } },
    { accessorKey: "description", header: "Description", width: "22%", meta: { align: "left" } },
    {
      header: `Total${unitLabel}`,
      width: "14%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7, fontWeight: "bold" }}>{num(row.original.totalConsumption)}</Text>,
    },
    {
      header: "Avg / Period",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{num(row.original.averagePerPeriod)}</Text>,
    },
    {
      header: "Peak",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{num(row.original.peakValue)}</Text>,
    },
    {
      header: "Share %",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{num(row.original.sharePercent, 1)}%</Text>,
    },
    {
      header: hasPrev ? "vs Prev %" : "Logs",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7 }}>
          {hasPrev
            ? row.original.changePercent !== null
              ? `${row.original.changePercent > 0 ? "+" : ""}${num(row.original.changePercent, 1)}%`
              : "-"
            : String(row.original.dataPoints)}
        </Text>
      ),
    },
  ];
}

export function getPeriodPdfColumns(unitLabel: string, hasPrev: boolean, hasCost: boolean): PDFColumnDef<ConsumptionPeriodRow>[] {
  return [
    { accessorKey: "label", header: "Period", width: "26%", meta: { align: "left" } },
    {
      header: `Total${unitLabel}`,
      width: "15%",
      meta: { align: "right" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, fontWeight: "bold", color: row.original.targetExceeded ? PDFTheme.destructive : PDFTheme.foreground }}>
          {num(row.original.totalConsumption)}
        </Text>
      ),
    },
    ...(hasPrev
      ? [
          {
            header: `Previous${unitLabel}`,
            width: "15%",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPeriodRow } }) => (
              <Text style={{ fontSize: 7 }}>{num(row.original.previousTotalConsumption)}</Text>
            ),
          },
          {
            header: "Change %",
            width: "11%",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPeriodRow } }) => {
              const pct = row.original.changePercent;
              return (
                <Text style={{ fontSize: 7, color: pct === null ? PDFTheme.muted : pct > 0 ? PDFTheme.destructive : PDFTheme.success }}>
                  {pct === null ? "-" : `${pct > 0 ? "+" : ""}${num(pct, 1)}%`}
                </Text>
              );
            },
          },
        ]
      : []),
    {
      header: "Share %",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{num(row.original.sharePercent, 1)}%</Text>,
    },
    ...(hasCost
      ? [
          {
            header: "Est. Cost",
            width: "13%",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: ConsumptionPeriodRow } }) => <Text style={{ fontSize: 7 }}>{num(row.original.cost)}</Text>,
          },
        ]
      : []),
    {
      header: "Logs",
      width: "9%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{String(row.original.dataPoints)}</Text>,
    },
    {
      header: "Bad Quality",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, color: row.original.badQualityCount > 0 ? PDFTheme.destructive : PDFTheme.muted }}>
          {String(row.original.badQualityCount)}
        </Text>
      ),
    },
  ];
}
