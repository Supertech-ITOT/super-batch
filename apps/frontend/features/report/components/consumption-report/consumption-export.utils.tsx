import { ReportMetadataResponse } from "../../types/report.types";
import { ConsumptionReportResponse } from "../../types/consumption-report.types";
import { downloadPdfDocument, printPdfDocument, triggerBlobDownload } from "../common/report-pdf.utils";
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
  const headers = [
    "Period",
    "Start Date",
    "End Date",
    ...report.tags.map((t) => `"${t.name} (${t.tagName})"`),
    `Total (${report.unit ?? "units"})`,
    ...(hasPrev ? ["Previous Total", "Change %"] : []),
    "Share %",
    ...(report.costPerUnit !== null ? ["Estimated Cost"] : []),
    "Data Points",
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
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, `consumption-report-${report.startDate}-to-${report.endDate}.csv`);
  toast.success("CSV exported successfully");
}
