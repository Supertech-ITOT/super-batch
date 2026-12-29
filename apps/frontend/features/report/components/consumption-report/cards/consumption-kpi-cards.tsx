import { AlertTriangle, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/common/lib/utils";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { fmtNum } from "../export/consumption-export.utils";

export default function ConsumptionKpiCards({ report }: { report: ConsumptionReportResponse }) {
  const unit = report.unit ?? "";
  const unitSuffix = unit ? ` ${unit}` : "";
  const changePct = report.summary.changePercent;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs text-muted-foreground font-medium">Total Consumption</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">
            {fmtNum(report.summary.totalConsumption)}
            <span className="text-xs font-medium text-muted-foreground ml-1">{unit}</span>
          </p>
          {changePct !== null && (
            <div className={cn("inline-flex items-center gap-1 text-xs font-medium mt-1.5", changePct > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400")}>
              {changePct > 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {changePct > 0 ? "+" : ""}{fmtNum(changePct, 1)}% vs previous period
            </div>
          )}
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs text-muted-foreground font-medium">
            Average / {report.granularity === "WEEKLY" ? "Week" : report.granularity === "DAILY" ? "Day" : "Period"}
          </p>
          <p className="text-2xl font-bold mt-1 tracking-tight">
            {fmtNum(report.summary.averagePerPeriod)}
            <span className="text-xs font-medium text-muted-foreground ml-1">{unit}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1.5">Across {report.summary.periodCount} periods</p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs text-muted-foreground font-medium">Peak Consumption</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">
            {fmtNum(report.summary.peakValue)}
            <span className="text-xs font-medium text-muted-foreground ml-1">{unit}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1.5 truncate" title={report.summary.peakLabel}>{report.summary.peakLabel}</p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs text-muted-foreground font-medium">{report.summary.totalCost !== null ? "Estimated Cost" : "Lowest Period"}</p>
          <p className="text-2xl font-bold mt-1 tracking-tight">
            {report.summary.totalCost !== null ? fmtNum(report.summary.totalCost) : fmtNum(report.summary.minValue)}
            {report.summary.totalCost === null && <span className="text-xs font-medium text-muted-foreground ml-1">{unit}</span>}
          </p>
          <p className="text-xs text-muted-foreground mt-1.5 truncate">
            {report.summary.totalCost !== null ? `Rate: ${report.costPerUnit}/${unit || "unit"}` : report.summary.minLabel}
          </p>
        </div>
      </div>

      {(report.summary.targetExceededCount > 0 || report.summary.badQualityCount > 0) && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="size-4 shrink-0" />
          {report.summary.targetExceededCount > 0 && (
            <span><strong>{report.summary.targetExceededCount}</strong> period(s) exceeded target of {fmtNum(report.targetPerPeriod)}{unitSuffix}.</span>
          )}
          {report.summary.badQualityCount > 0 && (
            <span><strong>{report.summary.badQualityCount}</strong> non-GOOD reading(s) {report.goodQualityOnly ? "(excluded)." : "(included)."}</span>
          )}
        </div>
      )}
    </div>
  );
}
