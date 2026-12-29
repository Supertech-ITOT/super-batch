import { ReportMetadataResponse } from "../../../types/report.types";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { downloadPdfDocument, printPdfDocument, triggerBlobDownload } from "../../common/report-pdf.utils";
import { toast } from "sonner";
import ConsumptionReportPdf from "./consumption-report-pdf";

export const fmtNum = (val: number | null | undefined, digits = 2) =>
  val === null || val === undefined || Number.isNaN(val)
    ? "-"
    : val.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export async function downloadConsumptionPdf(report: ConsumptionReportResponse, metadata: ReportMetadataResponse) {
  await downloadPdfDocument(
    <ConsumptionReportPdf report={report} metadata={metadata} />,
    `consumption-report-${report.startDate}-to-${report.endDate}.pdf`,
    "Consumption report PDF downloaded",
  );
}

export async function printConsumptionPdf(report: ConsumptionReportResponse, metadata: ReportMetadataResponse) {
  await printPdfDocument(<ConsumptionReportPdf report={report} metadata={metadata} />);
}

export function exportConsumptionCsv(report: ConsumptionReportResponse) {
  const hasPrev = report.summary.previousTotalConsumption !== null;
  const unit = report.unit ?? "units";
  const summaryLines = [
    ["CONSUMPTION REPORT SUMMARY"],
    ["From", report.startDate, "To", report.endDate],
    ["Granularity", report.granularity, "Mode", report.calculationMode],
    ["Total Consumption", `${report.summary.totalConsumption.toFixed(2)} ${unit}`, "Avg / Period", `${report.summary.averagePerPeriod.toFixed(2)} ${unit}`],
    ...(hasPrev
      ? [["Previous Total", `${report.summary.previousTotalConsumption?.toFixed(2) ?? "-"} ${unit}`, "Change %", report.summary.changePercent !== null ? `${report.summary.changePercent.toFixed(2)}%` : "-"]]
      : []),
    ["Peak Value", `${report.summary.peakValue.toFixed(2)} ${unit}`, "Peak Tag", report.summary.peakTagName ?? "-"],
    ["Total Logs", String(report.summary.totalDataPoints), "Bad Quality", String(report.summary.badQualityCount)],
    [],
  ];

  const headers = [
    "Period",
    "Start Date",
    "End Date",
    ...report.tags.map((t) => `"${t.tagName} (${t.description})"`),
    `Total (${unit})`,
    ...(hasPrev ? ["Previous Total", "Change %"] : []),
    "Share %",
    ...(report.costPerUnit !== null ? ["Estimated Cost"] : []),
    "Logs",
    "Bad Quality",
  ];
  const rows = report.rows.map((row) =>
    [
      `"${row.label}"`,
      row.startDate,
      row.endDate,
      ...report.tags.map((t) => (row.tagValues[t.tagName] ?? 0).toFixed(2)),
      row.totalConsumption.toFixed(2),
      ...(hasPrev ? [row.previousTotalConsumption?.toFixed(2) ?? "", row.changePercent?.toFixed(2) ?? ""] : []),
      row.sharePercent.toFixed(2),
      ...(report.costPerUnit !== null ? [row.cost?.toFixed(2) ?? ""] : []),
      String(row.dataPoints),
      String(row.badQualityCount),
    ].join(","),
  );
  const csvContent = [...summaryLines.map((l) => l.join(",")), headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, `consumption-report-${report.startDate}-to-${report.endDate}.csv`);
  toast.success("CSV exported successfully");
}
