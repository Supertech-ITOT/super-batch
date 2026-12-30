import { Text } from "@react-pdf/renderer";
import { type PDFColumnDef } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme } from "@/common/components/pdf/core/PDFStyles";
import { OnOffPeriodRow, OnOffReportResponse, OnOffSession, TagOnOffSeries } from "../../../types/on-off-report.types";
import { formatDateTime, formatDuration } from "./on-off-format.utils";

export interface OnOffPdfColumnOptions {
  showLogs?: boolean;
  showBadQuality?: boolean;
}

export function getOnOffTagPdfColumns(): PDFColumnDef<TagOnOffSeries>[] {
  return [
    { accessorKey: "description", header: "Description", width: "28%", meta: { align: "left" } },
    { accessorKey: "tagName", header: "Tag Name", width: "24%", meta: { align: "left" } },
    {
      header: "Total Runtime",
      width: "16%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontWeight: "bold" }}>{formatDuration(row.original.totalRunSeconds)}</Text>,
    },
    {
      header: "Hours",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{row.original.totalRunHours.toFixed(2)}</Text>,
    },
    {
      header: "Starts",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{String(row.original.startCount)}</Text>,
    },
    {
      header: "Util %",
      width: "12%",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{`${row.original.utilizationPercent.toFixed(1)}%`}</Text>,
    },
  ];
}

export function getOnOffPeriodPdfColumns(
  report: OnOffReportResponse,
  options?: OnOffPdfColumnOptions,
): PDFColumnDef<OnOffPeriodRow>[] {
  const showLogs = options?.showLogs ?? true;
  const showBadQuality = options?.showBadQuality ?? true;

  return [
    { accessorKey: "label", header: "Period", meta: { align: "left" } },
    ...report.tags.map((tag) => ({
      header: `${tag.tagName} (hrs)`,
      meta: { align: "right" as const },
      cell: ({ row }: { row: { original: OnOffPeriodRow } }) => (
        <Text>{(row.original.tagRunHours[tag.tagName] ?? 0).toFixed(2)}</Text>
      ),
    })),
    {
      header: "Total Runtime",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontWeight: "bold" }}>{formatDuration(row.original.totalRunSeconds)}</Text>,
    },
    {
      header: "Starts",
      meta: { align: "right" },
      cell: ({ row }) => <Text>{String(row.original.startCount)}</Text>,
    },
    ...(showLogs
      ? [
          {
            header: "Logs",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: OnOffPeriodRow } }) => <Text>{String(row.original.dataPoints)}</Text>,
          },
        ]
      : []),
    ...(showBadQuality
      ? [
          {
            header: "Bad Quality",
            meta: { align: "right" as const },
            cell: ({ row }: { row: { original: OnOffPeriodRow } }) => (
              <Text style={{ color: row.original.badQualityCount > 0 ? PDFTheme.destructive : PDFTheme.muted }}>
                {String(row.original.badQualityCount)}
              </Text>
            ),
          },
        ]
      : []),
  ];
}

export function getOnOffSessionPdfColumns(): PDFColumnDef<OnOffSession>[] {
  return [
    { accessorKey: "tagName", header: "Tag", width: "22%", meta: { align: "left" } },
    {
      header: "Start Time (ON / 1)",
      width: "24%",
      meta: { align: "left" },
      cell: ({ row }) => <Text>{formatDateTime(row.original.startTime)}</Text>,
    },
    {
      header: "End Time (OFF / 0)",
      width: "24%",
      meta: { align: "left" },
      cell: ({ row }) => <Text>{formatDateTime(row.original.endTime)}</Text>,
    },
    {
      header: "Duration",
      width: "16%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontWeight: "bold" }}>{formatDuration(row.original.durationSeconds)}</Text>,
    },
    {
      header: "Status",
      width: "14%",
      meta: { align: "center" },
      cell: ({ row }) => (
        <Text style={{ color: row.original.running ? PDFTheme.primary : PDFTheme.muted }}>
          {row.original.statusText || (row.original.running ? "RUNNING" : "COMPLETED")}
        </Text>
      ),
    },
  ];
}
