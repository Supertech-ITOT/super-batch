"use client";

import { Activity, AlertTriangle, CheckCircle2, Tags } from "lucide-react";
import { TagLogEntry } from "../../types/tag-trend.types";

type Props = {
  logs: TagLogEntry[];
  selectedCount: number;
};

export default function TagTrendKpiCards({ logs, selectedCount }: Props) {
  const total = logs.length;
  const bad = logs.filter((l) => (l.quality ?? "").toUpperCase() === "BAD").length;
  const good = logs.filter((l) => (l.quality ?? "").toUpperCase() === "GOOD").length;
  const goodPct = total > 0 ? ((good / total) * 100).toFixed(1) : "0.0";

  const cards = [
    { label: "Total Logs", value: total.toLocaleString(), icon: Activity, className: "text-primary" },
    { label: "Tags Compared", value: String(selectedCount), icon: Tags, className: "text-blue-600 dark:text-blue-400" },
    { label: "Good Quality", value: `${goodPct}%`, icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-400" },
    { label: "Bad Quality", value: bad.toLocaleString(), icon: AlertTriangle, className: bad > 0 ? "text-destructive" : "text-muted-foreground" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 shrink-0">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="rounded-2xl border bg-card p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{card.label}</p>
              <p className="text-lg font-bold tracking-tight tabular-nums mt-0.5">{card.value}</p>
            </div>
            <div className="size-9 rounded-xl bg-muted/60 flex items-center justify-center shrink-0">
              <Icon className={`size-4.5 ${card.className}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
