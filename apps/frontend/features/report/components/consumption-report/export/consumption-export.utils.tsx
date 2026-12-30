import { toast } from "sonner";
import { ReportMetadataResponse } from "../../../types/report.types";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { downloadPdfDocument, printPdfDocument, triggerBlobDownload } from "../../common/report-pdf.utils";
import { csvCell, formatReportDateTime, formatReportFileDate, formatReportNumber } from "../../common/report-format.utils";
import ConsumptionReportPdf from "./consumption-report-pdf";
import type { ConsumptionPdfColumnOptions } from "./consumption-pdf-columns";

export const fmtNum = formatReportNumber;

export async function downloadConsumptionPdf(
  report: ConsumptionReportResponse,
  metadata: ReportMetadataResponse,
  options?: ConsumptionPdfColumnOptions,
) {
  await downloadPdfDocument(
    <ConsumptionReportPdf report={report} metadata={metadata} options={options} />,
    `consumption-report-${formatReportFileDate(report.startDate)}-to-${formatReportFileDate(report.endDate)}.pdf`,
    "Consumption report PDF downloaded",
  );
}

export async function printConsumptionPdf(
  report: ConsumptionReportResponse,
  metadata: ReportMetadataResponse,
  options?: ConsumptionPdfColumnOptions,
) {
  await printPdfDocument(<ConsumptionReportPdf report={report} metadata={metadata} options={options} />);
}

export function exportConsumptionCsv(report: ConsumptionReportResponse, options?: ConsumptionPdfColumnOptions) {
  const showShare = options?.showShare ?? true;
  const showLogs = options?.showLogs ?? true;
  const showBadQuality = options?.showBadQuality ?? true;
  const isSingleTag = report.tags.length === 1;
  const hasPrev = report.summary.previousTotalConsumption !== null;
  const hasCost = report.costPerUnit !== null;
  const unitSpace = report.unit ? ` ${report.unit}` : "";
  const unitSuffix = report.unit ? ` (${report.unit})` : "";
  const singleBuckets = isSingleTag ? report.tags[0].buckets : null;

  const summaryLines = [
    ["CONSUMPTION REPORT SUMMARY"],
    ["From", csvCell(formatReportDateTime(report.startDate)), "To", csvCell(formatReportDateTime(report.endDate))],
    ["Mode", report.calculationMode, "Tags", String(report.tags.length)],
    ["Total Consumption", csvCell(`${report.summary.totalConsumption.toFixed(2)}${unitSpace}`), "Avg / Period", csvCell(`${report.summary.averagePerPeriod.toFixed(2)}${unitSpace}`)],
    ...(hasPrev
      ? [["Previous Total", csvCell(`${report.summary.previousTotalConsumption?.toFixed(2) ?? "-"}${unitSpace}`), "Change %", report.summary.changePercent !== null ? `${report.summary.changePercent.toFixed(2)}%` : "-"]]
      : []),
    ["Peak Value", csvCell(`${report.summary.peakValue.toFixed(2)}${unitSpace}`), "Peak Tag", csvCell(report.summary.peakTagName ?? "-")],
    ...(showLogs || showBadQuality
      ? [[
          ...(showLogs ? ["Total Logs", String(report.summary.totalDataPoints)] : []),
          ...(showBadQuality ? ["Bad Quality", String(report.summary.badQualityCount)] : []),
        ]]
      : []),
    [],
  ];

  const headers = [
    "Period",
    ...(isSingleTag ? ["Opening", "Closing"] : report.tags.map((t) => csvCell(t.tagName))),
    csvCell(`Consumption${unitSuffix}`),
    ...(hasPrev ? ["Previous", "Change %"] : []),
    ...(showShare ? ["Share %"] : []),
    ...(hasCost ? ["Est. Cost"] : []),
    ...(showLogs ? ["Logs"] : []),
    ...(showBadQuality ? ["Bad Quality"] : []),
  ];

  const rows = report.rows.map((row, idx) =>
    [
      csvCell(row.targetExceeded ? `${row.label} (Over)` : row.label),
      ...(isSingleTag
        ? [
            singleBuckets?.[idx]?.openingValue != null ? singleBuckets[idx].openingValue!.toFixed(2) : "-",
            singleBuckets?.[idx]?.closingValue != null ? singleBuckets[idx].closingValue!.toFixed(2) : "-",
          ]
        : report.tags.map((t) => (row.tagValues[t.tagName] ?? 0).toFixed(2))),
      row.totalConsumption.toFixed(2),
      ...(hasPrev
        ? [
            row.previousTotalConsumption != null ? row.previousTotalConsumption.toFixed(2) : "-",
            row.changePercent != null ? `${row.changePercent > 0 ? "+" : ""}${row.changePercent.toFixed(1)}%` : "-",
          ]
        : []),
      ...(showShare ? [`${row.sharePercent.toFixed(1)}%`] : []),
      ...(hasCost ? [row.cost != null ? row.cost.toFixed(2) : "-"] : []),
      ...(showLogs ? [String(row.dataPoints)] : []),
      ...(showBadQuality ? [String(row.badQualityCount)] : []),
    ].join(","),
  );

  const csvContent = "\uFEFF" + [...summaryLines.map((l) => l.join(",")), headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(
    blob,
    `consumption-report-${formatReportFileDate(report.startDate)}-to-${formatReportFileDate(report.endDate)}.csv`,
  );
  toast.success("CSV exported successfully");
}
