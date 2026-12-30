import { Activity, ArrowDownRight, ArrowUpRight, Coins, Gauge, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/common/lib/utils";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { ReportKpiCard } from "../../common/report-kpi-card";
import { fmtNum } from "../export/consumption-export.utils";

export default function ConsumptionKpiCards({ report }: { report: ConsumptionReportResponse }) {
  const unit = report.unit ?? "";
  const changePct = report.summary.changePercent;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
      <ReportKpiCard
        label="Total Consumption"
        value={report.summary.totalConsumption}
        decimals={2}
        unit={unit || undefined}
        icon={Gauge}
        iconClassName="text-primary"
        iconContainerClassName="bg-primary/10 border-primary/20"
        subtitle={
          changePct !== null ? (
            <span className={cn("inline-flex items-center gap-0.5 font-medium", changePct > 0 ? "text-destructive" : "text-primary")}>
              {changePct > 0 ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {changePct > 0 ? "+" : ""}
              {fmtNum(changePct, 1)}% vs previous period
            </span>
          ) : undefined
        }
      />

      <ReportKpiCard
        label="Average / Day"
        value={report.summary.averagePerPeriod}
        decimals={2}
        unit={unit || undefined}
        icon={Activity}
        iconClassName="text-blue-600 dark:text-blue-400"
        iconContainerClassName="bg-blue-500/10 border-blue-500/20"
        subtitle={`Across ${report.summary.periodCount} periods`}
      />

      <ReportKpiCard
        label="Peak"
        value={report.summary.peakValue}
        decimals={2}
        unit={unit || undefined}
        icon={TrendingUp}
        iconClassName="text-amber-600 dark:text-amber-400"
        iconContainerClassName="bg-amber-500/10 border-amber-500/20"
        subtitle={report.summary.peakLabel}
        subtitleTitle={report.summary.peakLabel}
      />

      <ReportKpiCard
        label={report.summary.totalCost !== null ? "Estimated Cost" : "Lowest"}
        value={report.summary.totalCost !== null ? report.summary.totalCost : report.summary.minValue}
        decimals={2}
        unit={report.summary.totalCost === null ? unit || undefined : undefined}
        icon={report.summary.totalCost !== null ? Coins : TrendingDown}
        iconClassName="text-muted-foreground"
        iconContainerClassName="bg-muted/60 border-border"
        subtitle={report.summary.totalCost !== null ? `Rate: ${report.costPerUnit}/${unit || "unit"}` : report.summary.minLabel}
      />
    </div>
  );
}
