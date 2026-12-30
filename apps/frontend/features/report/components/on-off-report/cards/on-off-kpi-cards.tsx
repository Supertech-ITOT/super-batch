import { Clock, Play, Power, Timer } from "lucide-react";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { ReportKpiCard } from "../../common/report-kpi-card";
import { formatDuration } from "../export/on-off-format.utils";

export default function OnOffKpiCards({ report }: { report: OnOffReportResponse }) {
  const { summary } = report;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
      <ReportKpiCard
        label="Total Runtime"
        value={summary.totalRunSeconds}
        formatValue={formatDuration}
        icon={Clock}
        iconClassName="text-primary"
        iconContainerClassName="bg-primary/10 border-primary/20"
        subtitle={`${summary.totalRunHours.toFixed(2)} hrs${summary.changePercent !== null ? ` • ${summary.changePercent > 0 ? "+" : ""}${summary.changePercent}% vs prev` : ""}`}
      />

      <ReportKpiCard
        label="Utilization"
        value={summary.utilizationPercent}
        decimals={1}
        suffix="%"
        icon={Power}
        iconClassName="text-primary"
        iconContainerClassName="bg-primary/10 border-primary/20"
        subtitle={`Off time: ${formatDuration(summary.totalOffSeconds)}`}
      />

      <ReportKpiCard
        label="Start Cycles"
        value={summary.totalStartCount}
        icon={Play}
        iconClassName="text-blue-600 dark:text-blue-400"
        iconContainerClassName="bg-blue-500/10 border-blue-500/20"
        subtitle="0 → 1 transitions recorded"
      />

      <ReportKpiCard
        label="Longest Run"
        value={summary.longestSessionSeconds}
        formatValue={formatDuration}
        icon={Timer}
        iconClassName="text-amber-600 dark:text-amber-400"
        iconContainerClassName="bg-amber-500/10 border-amber-500/20"
        subtitle={`Avg run: ${formatDuration(summary.averageSessionSeconds)}`}
      />
    </div>
  );
}
