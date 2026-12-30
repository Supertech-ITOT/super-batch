import { format } from "date-fns";
import { toast } from "sonner";
import { minutesToADuration } from "@/common/utils/duration.util";
import { toDisplayText } from "@/common/lib/format-enum";
import { BatchReportResponse } from "../../types/report.types";
import { triggerBlobDownload } from "../common/blob-download.utils";

const csvCell = (val: string | number | null | undefined) => `"${String(val ?? "-").replace(/"/g, '""')}"`;

const fmtDate = (val?: string | null) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return "-";
  return format(d, "dd MMM yyyy, hh:mm a");
};

const fmtNum = (val?: number | null) => (val === null || val === undefined ? "-" : val.toFixed(2));

export function exportBatchDetailCsv(batch: BatchReportResponse) {
  const { info, sops, mat, par, qc } = batch;
  const lines: string[] = [];

  // 1. Batch Information
  lines.push("BATCH INFORMATION");
  lines.push(["Batch Number", csvCell(info.batchNo), "Status", csvCell(toDisplayText(info.status))].join(","));
  lines.push(["Unit", csvCell(`${info.unit?.name ?? "-"} (${info.unit?.code ?? "-"})`), "Product", csvCell(`${info.product?.name ?? "-"} (${info.product?.code ?? "-"})`)].join(","));
  lines.push(["Master Recipe", csvCell(info.masterRecipeName), "Control Recipe", csvCell(info.controlRecipeName)].join(","));
  lines.push(["Start Date", csvCell(fmtDate(info.startDateTime)), "End Date", csvCell(fmtDate(info.endDateTime))].join(","));
  lines.push(["Standard Time", csvCell(minutesToADuration(info.standardTime)), "Actual Time", csvCell(minutesToADuration(info.actualTime)), "Variance Time", csvCell(minutesToADuration(info.varianceTime))].join(","));
  lines.push(["Standard Size (KG)", fmtNum(info.standardSize), "Actual Size (KG)", fmtNum(info.actualSize), "Variance Size (KG)", fmtNum(info.varianceSize)].join(","));
  lines.push(["Completed Steps", String(info.completedSteps), "Total Steps", String(info.totalSteps), "Shift Incharge", csvCell(info.shiftIncharge)].join(","));
  lines.push("");

  // 2. SOP Execution Details
  lines.push("SOP EXECUTION DETAILS");
  lines.push(["Step No", "Action", "Transition", "Message", "From Equipment", "To Equipment", "Start Date", "End Date", "Std Time", "Act Time", "Var Time", "Status", "Remark"].join(","));
  for (const s of sops) {
    lines.push(
      [
        String(s.stepNo),
        csvCell(s.action),
        csvCell(s.transition),
        csvCell(s.message),
        csvCell(s.fromEquipment),
        csvCell(s.toEquipment),
        csvCell(fmtDate(s.startDateTime)),
        csvCell(fmtDate(s.endDateTime)),
        csvCell(minutesToADuration(s.standardTime)),
        csvCell(minutesToADuration(s.actualTime)),
        csvCell(minutesToADuration(s.varianceTime)),
        csvCell(toDisplayText(s.status)),
        csvCell(s.remark),
      ].join(","),
    );
  }
  lines.push("");

  // 3. Material Consumption
  lines.push("BATCH MATERIAL CONSUMPTION");
  if (mat.statsData?.length) {
    lines.push(["Label", "Value", "Unit"].join(","));
    for (const st of mat.statsData) {
      lines.push([csvCell(st.label), fmtNum(st.value), csvCell(st.unit)].join(","));
    }
    lines.push("");
  }
  lines.push(["Step No", "Loop", "Material Name", "Material Code", "Start Date", "End Date", "Std Qty", "Act Qty", "Var Qty", "Var %"].join(","));
  for (const m of mat.tableData) {
    lines.push(
      [
        String(m.stepNo),
        m.loop ?? "-",
        csvCell(m.materialName),
        csvCell(m.materialCode),
        csvCell(fmtDate(m.startDateTime)),
        csvCell(fmtDate(m.endDateTime)),
        fmtNum(m.stdQty),
        fmtNum(m.actQty),
        fmtNum(m.varQty),
        fmtNum(m.varPct),
      ].join(","),
    );
  }
  lines.push("");

  // 4. Step Wise Parameters
  lines.push("STEP WISE PARAMETERS");
  if (par.statsData?.length) {
    lines.push(["Parameter", "Label", "Value", "Unit"].join(","));
    for (const st of par.statsData) {
      lines.push([csvCell(st.parameterName), csvCell(st.label), fmtNum(st.value), csvCell(st.unit)].join(","));
    }
    lines.push("");
  }
  lines.push(["Parameter", "Step No", "Date Time", "Std Value", "Act Value", "Deviation", "Deviation %"].join(","));
  for (const p of par.data) {
    lines.push(
      [
        csvCell(p.parameterName),
        String(p.stepNo),
        csvCell(fmtDate(p.dateTime)),
        fmtNum(p.stdVal),
        fmtNum(p.actVal),
        fmtNum(p.deviation),
        fmtNum(p.deviationPercent),
      ].join(","),
    );
  }
  lines.push("");

  // 5. Quality Check Samples
  lines.push("QUALITY CHECK SAMPLES");
  if (qc.statsData?.length) {
    lines.push(["Label", "Value"].join(","));
    for (const st of qc.statsData) {
      lines.push([csvCell(st.label), String(st.value)].join(","));
    }
    lines.push("");
  }
  lines.push(["Sample No", "Sample Date", "Parameter", "Step No", "Loop", "Value", "Type", "Min", "Max", "Result Status"].join(","));
  for (const sample of qc.list) {
    for (const r of sample.results) {
      lines.push(
        [
          csvCell(sample.sampleNo),
          csvCell(fmtDate(sample.sampleDateTime)),
          csvCell(r.parameterName),
          String(r.stepNo),
          String(r.loop),
          csvCell(r.value),
          csvCell(r.type),
          fmtNum(r.min),
          fmtNum(r.max),
          csvCell(toDisplayText(r.resultStatus)),
        ].join(","),
      );
    }
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, `batch-${info.batchNo}-report.csv`);
  toast.success("Batch report CSV exported successfully");
}
