import { pdf } from "@react-pdf/renderer";
import { toast } from "sonner";
import { ReportMetadataResponse } from "../../types/report.types";
import { ConsumptionReportResponse } from "../../types/consumption-report.types";
import ConsumptionReportPdf from "./consumption-report-pdf";

export const fmtNum = (val: number | null | undefined, digits = 2) =>
  val === null || val === undefined || Number.isNaN(val)
    ? "-"
    : val.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

const triggerDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const safeFileStamp = (value: string) => value.replace(/[T:]/g, "-").slice(0, 16);

export async function downloadConsumptionPdf(report: ConsumptionReportResponse, metadata: ReportMetadataResponse) {
  const blob = await pdf(<ConsumptionReportPdf report={report} metadata={metadata} />).toBlob();
  triggerDownload(blob, `consumption-report-${safeFileStamp(report.startDate)}-to-${safeFileStamp(report.endDate)}.pdf`);
  toast.success("Consumption report PDF downloaded");
}

export async function printConsumptionPdf(report: ConsumptionReportResponse, metadata: ReportMetadataResponse) {
  const blob = await pdf(<ConsumptionReportPdf report={report} metadata={metadata} />).toBlob();
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    win.addEventListener("load", () => {
      win.focus();
      win.print();
    });
  } else {
    window.print();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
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
    ].join(",")
  );
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `consumption-report-${safeFileStamp(report.startDate)}-to-${safeFileStamp(report.endDate)}.csv`);
  toast.success("CSV exported successfully");
}
