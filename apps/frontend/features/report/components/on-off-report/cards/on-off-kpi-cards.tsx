import { Clock, Play, Power, Timer } from "lucide-react";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { formatDuration } from "../export/on-off-format.utils";

export default function OnOffKpiCards({ report }: { report: OnOffReportResponse }) {
  const { summary } = report;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
      <div className="rounded-xl border bg-card p-4 space-y-1">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Clock className="size-3.5 text-emerald-600" /> Total Runtime
        </p>
        <p className="text-xl font-bold">{formatDuration(summary.totalRunSeconds)}</p>
        <p className="text-[11px] text-muted-foreground">
          {summary.totalRunHours.toFixed(2)} hrs
          {summary.changePercent !== null ? ` • ${summary.changePercent > 0 ? "+" : ""}${summary.changePercent}% vs prev` : ""}
        </p>
      </div>
      <div className="rounded-xl border bg-card p-4 space-y-1">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Power className="size-3.5 text-primary" /> Utilization
        </p>
        <p className="text-xl font-bold">{summary.utilizationPercent.toFixed(1)}%</p>
        <p className="text-[11px] text-muted-foreground">Off time: {formatDuration(summary.totalOffSeconds)}</p>
      </div>
      <div className="rounded-xl border bg-card p-4 space-y-1">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Play className="size-3.5 text-blue-600" /> Start Cycles
        </p>
        <p className="text-xl font-bold">{summary.totalStartCount}</p>
        <p className="text-[11px] text-muted-foreground">0 → 1 transitions recorded</p>
      </div>
      <div className="rounded-xl border bg-card p-4 space-y-1">
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Timer className="size-3.5 text-amber-600" /> Longest Run
        </p>
        <p className="text-xl font-bold">{formatDuration(summary.longestSessionSeconds)}</p>
        <p className="text-[11px] text-muted-foreground">Avg run: {formatDuration(summary.averageSessionSeconds)}</p>
      </div>
    </div>
  );
}
