import { Text, View } from "@react-pdf/renderer";
import { PDFDocument, PDFFooter, PDFPage } from "@/common/components/pdf";
import { PDFHeader } from "@/common/components/pdf/core/PDFHeader";
import { PDFGrid } from "@/common/components/pdf/elements/PDFGrid";
import PDFStatsCard, { type PDFStatsData } from "@/common/components/pdf/elements/PDFStatsCard";
import { PDFTable } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme, styles } from "@/common/components/pdf/core/PDFStyles";
import { ReportMetadataResponse } from "../../../types/report.types";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { formatPdfDayWindow, formatReportDate } from "../../common/report-format.utils";
import {
  getPeriodPdfColumns,
  getTagSummaryPdfColumns,
  type ConsumptionPdfColumnOptions,
  type ConsumptionPdfRow,
} from "./consumption-pdf-columns";

const TITLE = "Consumption Report";
const SUBTITLE = "Tag-based consumption analytics with periodic totals, trend comparisons, cost estimates, and target tracking.";

type Props = {
  report: ConsumptionReportResponse;
  metadata: ReportMetadataResponse;
  options?: ConsumptionPdfColumnOptions;
};

export default function ConsumptionReportPdf({ report, metadata, options }: Props) {
  const unitLabel = report.unit ? ` (${report.unit})` : "";
  const hasPrev = report.summary.previousTotalConsumption !== null;
  const singleBuckets = report.tags.length === 1 ? report.tags[0].buckets : null;
  const pdfRows: ConsumptionPdfRow[] = report.rows.map((row, idx) => ({
    ...row,
    openingValue: singleBuckets ? singleBuckets[idx]?.openingValue : null,
    closingValue: singleBuckets ? singleBuckets[idx]?.closingValue : null,
  }));

  const headerDetails = [
    { label: "Date Range", value: `${formatReportDate(report.startDate)} - ${formatReportDate(report.endDate)} (${report.totalDays}d)` },
    { label: "Day Window", value: formatPdfDayWindow(report.dayStartHour) },
    { label: "Mode", value: report.calculationMode },
    { label: "Tags", value: report.tags.map((t) => t.tagName).join(", ") },
  ];

  const stats: PDFStatsData[] = [
    { label: "Total Consumption", value: report.summary.totalConsumption, unit: report.unit ?? undefined, color: PDFTheme.primary },
    { label: "Average / Period", value: report.summary.averagePerPeriod, unit: report.unit ?? undefined },
    { label: `Peak (${report.summary.peakLabel})`, value: report.summary.peakValue, unit: report.unit ?? undefined, color: PDFTheme.warning },
    { label: `Minimum (${report.summary.minLabel})`, value: report.summary.minValue, unit: report.unit ?? undefined },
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
        <PDFTable columns={getTagSummaryPdfColumns(unitLabel, hasPrev, options)} data={report.tags} />

        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Period Breakdown</Text>
        <PDFTable columns={getPeriodPdfColumns(report, options)} data={pdfRows} />

        <PDFFooter />
      </PDFPage>
    </PDFDocument>
  );
}
