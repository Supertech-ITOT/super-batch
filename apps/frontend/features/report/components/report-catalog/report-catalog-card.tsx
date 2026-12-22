"use client";

import { ArrowRight } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { cn } from "@/common/lib/utils";
import type { ReportCatalogItem } from "./report-catalog.config";

type Props = {
  report: ReportCatalogItem;
  onSelect: (id: string) => void;
};

export default function ReportCatalogCard({ report, onSelect }: Props) {
  const Icon = report.icon;
  const isAvailable = report.status === "available";

  return (
    <button
      type="button"
      disabled={!isAvailable}
      onClick={() => isAvailable && onSelect(report.id)}
      className={cn(
        "group relative flex flex-col rounded-2xl border bg-card p-4 text-left transition-all",
        isAvailable
          ? "hover:border-primary/60 hover:shadow-md cursor-pointer"
          : "opacity-65 cursor-not-allowed"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className={cn("size-10 rounded-xl border flex items-center justify-center", report.accentClass)}>
          <Icon className="size-5" />
        </div>
        <Badge variant={isAvailable ? "default" : "secondary"} className="text-[10px] font-medium">
          {isAvailable ? "Ready" : "Coming Soon"}
        </Badge>
      </div>

      <div className="mt-3.5 space-y-1 flex-1">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
          {report.category}
        </p>
        <h3 className="text-sm font-semibold text-foreground">{report.title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
          {report.description}
        </p>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {report.highlights.map((h) => (
          <span key={h} className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {h}
          </span>
        ))}
      </div>

      {isAvailable && (
        <div className="mt-4 pt-3 border-t flex items-center justify-between text-xs font-medium text-primary">
          <span>Configure & Generate</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      )}
    </button>
  );
}
