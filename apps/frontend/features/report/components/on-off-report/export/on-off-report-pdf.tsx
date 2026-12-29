import { Text, View } from "@react-pdf/renderer";
import { format } from "date-fns";
import { PDFDocument, PDFFooter, PDFPage } from "@/common/components/pdf";
import { PDFHeader } from "@/common/components/pdf/core/PDFHeader";
import { PDFGrid } from "@/common/components/pdf/elements/PDFGrid";
import PDFStatsCard, { type PDFStatsData } from "@/common/components/pdf/elements/PDFStatsCard";
import { PDFTable, type PDFColumnDef } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme, styles } from "@/common/components/pdf/core/PDFStyles";
import { ReportMetadataResponse } from "../../../types/report.types";
import { OnOffPeriodRow, OnOffReportResponse, OnOffSession, TagOnOffSeries } from "../../../types/on-off-report.types";
import { formatDateTime, formatDuration } from "./on-off-format.utils";

const TITLE = "ON-OFF Runtime Report";
const SUBTITLE = "Boolean tag-based equipment runtime duration, start cycles, utilization %, and ON/OFF session history.";

const fmtDate = (iso?: string | null) => {
  if (!iso) return "-";
  try {
    return format(new Date(iso.includes("T") ? iso : `${iso}T00:00:00`), "dd MMM yyyy");
  } catch {
    return iso;
  }
};

const fmtHour = (hour: number) => {
  const h = ((hour % 24) + 24) % 24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:00 ${suffix}`;
};

type Props = {
  report: OnOffReportResponse;
  metadata: ReportMetadataResponse;
  includeSessions?: boolean;
  maxSessions?: number;
};

export default function OnOffReportPdf({
  report,
  metadata,
  includeSessions = true,
  maxSessions = 100,
}: Props) {
  const visibleSessions = includeSessions ? report.sessions.slice(0, maxSessions) : [];
  const truncatedCount = includeSessions ? Math.max(0, report.sessions.length - visibleSessions.length) : 0;
  const dayStart = report.dayStartHour ?? 7;
  const headerDetails = [
    { label: "Date Range", value: `${fmtDate(report.startDate)} - ${fmtDate(report.endDate)} (${report.totalDays}d)` },
    { label: "Day Window", value: `${fmtHour(dayStart)} - ${fmtHour(dayStart)}` },
    { label: "Breakdown", value: report.granularity === "WEEKLY" ? "7-Day (Weekly)" : report.granularity },
    { label: "Tags", value: report.tags.map((t) => t.tagName).join(", ") },
  ];

  const stats: PDFStatsData[] = [
    { label: "Total Runtime", value: report.summary.totalRunHours, unit: "hrs", color: PDFTheme.primary },
    { label: "Utilization", value: report.summary.utilizationPercent, unit: "%" },
    { label: "Start Cycles", value: report.summary.totalStartCount, color: PDFTheme.warning },
    { label: "Longest Run", value: Number((report.summary.longestSessionSeconds / 3600).toFixed(2)), unit: "hrs" },
  ];

  const tagColumns: PDFColumnDef<TagOnOffSeries>[] = [
    { accessorKey: "description", header: "Description", width: "26%", meta: { align: "left" } },
    { accessorKey: "tagName", header: "Tag Name", width: "22%", meta: { align: "left" } },
    {
      header: "Runtime",
      width: "16%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7, fontWeight: "bold" }}>{formatDuration(row.original.totalRunSeconds)}</Text>,
    },
    {
      header: "Hours",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{row.original.totalRunHours.toFixed(2)}</Text>,
    },
    {
      header: "Starts",
      width: "10%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{String(row.original.startCount)}</Text>,
    },
    {
      header: "Util %",
      width: "8%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{`${row.original.utilizationPercent.toFixed(1)}%`}</Text>,
    },
    {
      header: "State",
      width: "8%",
      meta: { align: "center" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, color: row.original.currentlyOn ? PDFTheme.success : PDFTheme.muted }}>
          {row.original.currentlyOn ? "ON" : "OFF"}
        </Text>
      ),
    },
  ];

  const periodColumns: PDFColumnDef<OnOffPeriodRow>[] = [
    { accessorKey: "label", header: "Period", width: "32%", meta: { align: "left" } },
    {
      header: "Total Runtime",
      width: "24%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7, fontWeight: "bold" }}>{formatDuration(row.original.totalRunSeconds)}</Text>,
    },
    {
      header: "Starts",
      width: "14%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{String(row.original.startCount)}</Text>,
    },
    {
      header: "Logs",
      width: "14%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{String(row.original.dataPoints)}</Text>,
    },
    {
      header: "Bad Quality",
      width: "16%",
      meta: { align: "right" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, color: row.original.badQualityCount > 0 ? PDFTheme.destructive : PDFTheme.muted }}>
          {String(row.original.badQualityCount)}
        </Text>
      ),
    },
  ];

  const sessionColumns: PDFColumnDef<OnOffSession>[] = [
    { accessorKey: "description", header: "Description", width: "22%", meta: { align: "left" } },
    {
      header: "Start (ON / 1)",
      width: "24%",
      meta: { align: "left" },
      cell: ({ row }) => <Text style={{ fontSize: 7 }}>{formatDateTime(row.original.startTime)}</Text>,
    },
    {
      header: "End (OFF / 0)",
      width: "24%",
      meta: { align: "left" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, color: row.original.running ? PDFTheme.muted : PDFTheme.foreground }}>
          {row.original.running ? "Still running" : formatDateTime(row.original.endTime)}
        </Text>
      ),
    },
    {
      header: "Duration",
      width: "16%",
      meta: { align: "right" },
      cell: ({ row }) => <Text style={{ fontSize: 7, fontWeight: "bold" }}>{formatDuration(row.original.durationSeconds)}</Text>,
    },
    {
      header: "Status",
      width: "14%",
      meta: { align: "center" },
      cell: ({ row }) => (
        <Text style={{ fontSize: 7, color: row.original.running ? PDFTheme.success : PDFTheme.muted }}>
          {row.original.statusText || (row.original.running ? "RUNNING" : "COMPLETED")}
        </Text>
      ),
    },
  ];

  return (
    <PDFDocument title={TITLE}>
      <PDFPage wrap>
        <View fixed>
          <PDFHeader
            title={TITLE}
            subtitle={SUBTITLE}
            companyName={metadata.companyName}
            generatedBy={metadata.generatedBy}
            generatedByEmail={metadata.generatedByEmail}
            generatedAt={metadata.generatedAt}
            companyLogo={metadata.companyLogo}
          />
        </View>

        <PDFGrid columns={4} gap={10} style={{ marginTop: 14, marginBottom: 8 }}>
          {headerDetails.map((h) => (
            <View key={h.label} style={{ paddingRight: 6 }}>
              <Text style={{ fontWeight: "bold", fontSize: 7, marginBottom: 2 }}>{h.label}</Text>
              <Text style={{ color: PDFTheme.muted, fontSize: 6.5, lineHeight: 1.3 }}>{h.value}</Text>
            </View>
          ))}
        </PDFGrid>

        <PDFStatsCard data={stats} columns={4} />

        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Tag Summary</Text>
        <PDFTable columns={tagColumns} data={report.tags} />

        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Period Breakdown</Text>
        <PDFTable columns={periodColumns} data={report.rows} />

        {includeSessions && report.sessions.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>
              ON-OFF Sessions ({visibleSessions.length}
              {truncatedCount > 0 ? ` of ${report.sessions.length}` : ""})
            </Text>
            <PDFTable columns={sessionColumns} data={visibleSessions} />
            {truncatedCount > 0 && (
              <Text style={{ fontSize: 6, color: PDFTheme.muted, marginTop: 4 }}>
                Showing the first {maxSessions} of {report.sessions.length} sessions. Export CSV for the full session log.
              </Text>
            )}
          </>
        )}

        {report.summary.badQualityCount > 0 && (
          <Text style={{ fontSize: 6, color: PDFTheme.warning, marginTop: 8 }}>
            Note: {report.summary.badQualityCount} reading(s) flagged non-GOOD quality
            {report.goodQualityOnly ? " and excluded." : " (included)."}
          </Text>
        )}

        <PDFFooter />
      </PDFPage>
    </PDFDocument>
  );
}
