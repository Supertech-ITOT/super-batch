"use client";

import { Activity, AlertTriangle, CheckCircle2, Tags } from "lucide-react";
import { TagLogEntry } from "../../types/tag-trend.types";
import { ReportKpiCard } from "../common/report-kpi-card";

type Props = {
  logs: TagLogEntry[];
  selectedCount: number;
};

export default function TagTrendKpiCards({ logs, selectedCount }: Props) {
  const total = logs.length;
  const bad = logs.filter((l) => (l.quality ?? "").toUpperCase() === "BAD").length;
  const good = logs.filter((l) => (l.quality ?? "").toUpperCase() === "GOOD").length;
  const goodPct = total > 0 ? (good / total) * 100 : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
      <ReportKpiCard
        label="Total Logs"
        value={total}
        icon={Activity}
        iconClassName="text-primary"
        iconContainerClassName="bg-primary/10 border-primary/20"
      />
      <ReportKpiCard
        label="Tags Compared"
        value={selectedCount}
        icon={Tags}
        iconClassName="text-blue-600 dark:text-blue-400"
        iconContainerClassName="bg-blue-500/10 border-blue-500/20"
      />
      <ReportKpiCard
        label="Good Quality"
        value={goodPct}
        decimals={1}
        suffix="%"
        icon={CheckCircle2}
        iconClassName="text-primary"
        iconContainerClassName="bg-primary/10 border-primary/20"
      />
      <ReportKpiCard
        label="Bad Quality"
        value={bad}
        icon={AlertTriangle}
        iconClassName={bad > 0 ? "text-destructive" : "text-muted-foreground"}
        iconContainerClassName={bad > 0 ? "bg-destructive/10 border-destructive/20" : "bg-muted/60 border-border"}
      />
    </div>
  );
}
