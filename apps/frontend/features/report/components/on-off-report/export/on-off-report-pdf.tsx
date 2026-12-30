import { Text, View } from "@react-pdf/renderer";
import { PDFDocument, PDFFooter, PDFPage } from "@/common/components/pdf";
import { PDFHeader } from "@/common/components/pdf/core/PDFHeader";
import { PDFGrid } from "@/common/components/pdf/elements/PDFGrid";
import PDFStatsCard, { type PDFStatsData } from "@/common/components/pdf/elements/PDFStatsCard";
import { PDFTable } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme, styles } from "@/common/components/pdf/core/PDFStyles";
import { ReportMetadataResponse } from "../../../types/report.types";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { formatPdfDayWindow, formatReportDate } from "../../common/report-format.utils";
import {
  getOnOffPeriodPdfColumns,
  getOnOffSessionPdfColumns,
  getOnOffTagPdfColumns,
} from "./on-off-pdf-columns";

const TITLE = "ON-OFF Runtime Report";
const SUBTITLE = "Boolean tag-based equipment runtime duration, start cycles, utilization %, and ON/OFF session history.";

type Props = {
  report: OnOffReportResponse;
  metadata: ReportMetadataResponse;
  includeSessions?: boolean;
  maxSessions?: number;
  showLogs?: boolean;
  showBadQuality?: boolean;
};

export default function OnOffReportPdf({
  report,
  metadata,
  includeSessions = true,
  maxSessions = 100,
  showLogs = true,
  showBadQuality = true,
}: Props) {
  const visibleSessions = includeSessions ? report.sessions.slice(0, maxSessions) : [];
  const truncatedCount = includeSessions ? Math.max(0, report.sessions.length - visibleSessions.length) : 0;
  const headerDetails = [
    { label: "Date Range", value: `${formatReportDate(report.startDate)} - ${formatReportDate(report.endDate)} (${report.totalDays}d)` },
    { label: "Day Window", value: formatPdfDayWindow(report.dayStartHour) },
    { label: "Tags", value: report.tags.map((t) => t.tagName).join(", ") },
  ];

  const stats: PDFStatsData[] = [
    { label: "Total Runtime", value: report.summary.totalRunHours, unit: "hrs", color: PDFTheme.primary },
    { label: "Utilization", value: report.summary.utilizationPercent, unit: "%" },
    { label: "Start Cycles", value: report.summary.totalStartCount, color: PDFTheme.warning },
    { label: "Longest Run", value: Number((report.summary.longestSessionSeconds / 3600).toFixed(2)), unit: "hrs" },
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

        <PDFGrid columns={3} gap={10} style={{ marginTop: 14, marginBottom: 8 }}>
          {headerDetails.map((h) => (
            <View key={h.label} style={{ paddingRight: 6 }}>
              <Text style={{ fontWeight: "bold", fontSize: 7, marginBottom: 2 }}>{h.label}</Text>
              <Text style={{ color: PDFTheme.muted, fontSize: 6.5, lineHeight: 1.3 }}>{h.value}</Text>
            </View>
          ))}
        </PDFGrid>

        <PDFStatsCard data={stats} columns={4} />

        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Tag Summary</Text>
        <PDFTable columns={getOnOffTagPdfColumns()} data={report.tags} />

        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Period Breakdown</Text>
        <PDFTable columns={getOnOffPeriodPdfColumns(report, { showLogs, showBadQuality })} data={report.rows} />

        {includeSessions && report.sessions.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>
              ON-OFF Sessions ({visibleSessions.length}
              {truncatedCount > 0 ? ` of ${report.sessions.length}` : ""})
            </Text>
            <PDFTable columns={getOnOffSessionPdfColumns()} data={visibleSessions} />
            {truncatedCount > 0 && (
              <Text style={{ fontSize: 6, color: PDFTheme.muted, marginTop: 4 }}>
                Showing the first {maxSessions} of {report.sessions.length} sessions. Export CSV for the full session log.
              </Text>
            )}
          </>
        )}

        <PDFFooter />
      </PDFPage>
    </PDFDocument>
  );
}
