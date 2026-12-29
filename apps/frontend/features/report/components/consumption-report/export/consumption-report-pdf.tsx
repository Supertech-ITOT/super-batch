import { Text, View } from "@react-pdf/renderer";
import { format } from "date-fns";
import { PDFDocument, PDFFooter, PDFPage } from "@/common/components/pdf";
import { PDFHeader } from "@/common/components/pdf/core/PDFHeader";
import { PDFGrid } from "@/common/components/pdf/elements/PDFGrid";
import PDFStatsCard, { type PDFStatsData } from "@/common/components/pdf/elements/PDFStatsCard";
import { PDFTable } from "@/common/components/pdf/elements/PDFTable";
import { PDFTheme, styles } from "@/common/components/pdf/core/PDFStyles";
import { ReportMetadataResponse } from "../../../types/report.types";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { getPeriodPdfColumns, getTagSummaryPdfColumns } from "./consumption-pdf-columns";

const TITLE = "Consumption Report";
const SUBTITLE = "Tag-based consumption analytics with periodic totals, trend comparisons, cost estimates, and target tracking.";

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
  report: ConsumptionReportResponse;
  metadata: ReportMetadataResponse;
};

export default function ConsumptionReportPdf({ report, metadata }: Props) {
  const unitLabel = report.unit ? ` ${report.unit}` : "";
  const hasPrev = report.summary.previousTotalConsumption !== null;
  const hasCost = report.costPerUnit !== null;

  const dayStart = report.dayStartHour ?? 7;
  const headerDetails = [
    { label: "Date Range", value: `${fmtDate(report.startDate)} - ${fmtDate(report.endDate)} (${report.totalDays}d)` },
    { label: "Day Window", value: `${fmtHour(dayStart)} - ${fmtHour(dayStart)}` },
    { label: "Breakdown", value: report.granularity === "WEEKLY" ? "7-Day (Weekly)" : report.granularity },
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

        <PDFGrid columns={5} gap={10} style={{ marginTop: 14, marginBottom: 8 }}>
          {headerDetails.map((h) => (
            <View key={h.label} style={{ paddingRight: 6 }}>
              <Text style={{ fontWeight: "bold", fontSize: 7, marginBottom: 2 }}>{h.label}</Text>
              <Text style={{ color: PDFTheme.muted, fontSize: 6.5, lineHeight: 1.3 }}>{h.value}</Text>
            </View>
          ))}
        </PDFGrid>

        <PDFStatsCard data={stats} columns={4} />

        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Tag Summary</Text>
        <PDFTable columns={getTagSummaryPdfColumns(unitLabel, hasPrev)} data={report.tags} />

        <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Period Breakdown</Text>
        <PDFTable columns={getPeriodPdfColumns(unitLabel, hasPrev, hasCost)} data={report.rows} />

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
