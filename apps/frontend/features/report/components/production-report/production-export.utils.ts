import { format } from "date-fns";
import { toast } from "sonner";
import { minutesToADuration } from "@/common/utils/duration.util";
import { toDisplayText } from "@/common/lib/format-enum";
import { BatchesResponse, ReportFilterDetails } from "../../types/report.types";
import { triggerBlobDownload } from "../common/blob-download.utils";

const csvCell = (val: string | number | null | undefined) => `"${String(val ?? "-").replace(/"/g, '""')}"`;

const fmtDate = (val?: Date | string | null) => {
  if (!val) return "-";
  const d = typeof val === "string" ? new Date(val) : val;
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return "-";
  return format(d, "dd MMM yyyy, hh:mm a");
};

export function exportProductionCsv(detail: ReportFilterDetails, batches: BatchesResponse[]) {
  const lines: string[] = [];

  lines.push("BATCH PRODUCTION REPORT SUMMARY");
  lines.push(
    [
      "Date Range",
      csvCell(
        detail.fromDate || detail.toDate
          ? `${detail.fromDate ? format(detail.fromDate, "dd MMM yyyy") : "Start"} - ${detail.toDate ? format(detail.toDate, "dd MMM yyyy") : "End"}`
          : "All Dates",
      ),
      "Batch Status",
      csvCell(detail.batchStatus ?? "All Status"),
    ].join(","),
  );
  lines.push(
    [
      "Processing Unit",
      csvCell(detail.unitName ?? "All Units"),
      "Product",
      csvCell(detail.productName ?? "All Products"),
    ].join(","),
  );
  lines.push(["Master Recipe", csvCell(detail.masterRecipeName ?? "All Recipes"), "Total Batches", String(batches.length)].join(","));
  lines.push("");

  lines.push(
    [
      "Batch No",
      "Unit Name",
      "Unit Code",
      "Product Name",
      "Product Code",
      "Master Recipe",
      "Control Recipe",
      "Shift Incharge",
      "Start Date",
      "End Date",
      "Std Time",
      "Act Time",
      "Var Time",
      "Std Size (KG)",
      "Act Size (KG)",
      "Var Size (KG)",
      "Completed Steps",
      "Total Steps",
      "Completion %",
      "Status",
    ].join(","),
  );

  for (const b of batches) {
    lines.push(
      [
        csvCell(b.batchNo),
        csvCell(b.unit?.name),
        csvCell(b.unit?.code),
        csvCell(b.product?.name),
        csvCell(b.product?.code),
        csvCell(b.masterRecipeName),
        csvCell(b.controlRecipeName),
        csvCell(b.shiftIncharge),
        csvCell(fmtDate(b.startDateTime)),
        csvCell(fmtDate(b.endDateTime)),
        csvCell(minutesToADuration(b.standardTime)),
        csvCell(minutesToADuration(b.actualTime)),
        csvCell(b.varianceTime == null ? "-" : minutesToADuration(b.varianceTime)),
        b.standardSize.toFixed(2),
        b.actualSize.toFixed(2),
        b.varianceSize.toFixed(2),
        String(b.completedSteps),
        String(b.totalSteps),
        `${b.completionPercentage.toFixed(1)}%`,
        csvCell(toDisplayText(b.status)),
      ].join(","),
    );
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, "production-report.csv");
  toast.success("Production report CSV exported successfully");
}
