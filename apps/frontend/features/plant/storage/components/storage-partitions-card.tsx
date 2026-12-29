"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Layers } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { formatBytes, YearGroup } from "../utils/storage.utils";

interface StoragePartitionsCardProps {
  yearGroups: YearGroup[];
  partitionCount: number;
  maxBytes: number;
}

export function StoragePartitionsCard({ yearGroups, partitionCount, maxBytes }: StoragePartitionsCardProps) {
  const defaultOpenYear = useState(() => {
    const currentYear = String(new Date().getFullYear());
    if (yearGroups.some((g) => g.year === currentYear)) return currentYear;
    return yearGroups[0]?.year ?? currentYear;
  })[0];
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({ [defaultOpenYear]: true });

  const toggleYear = (year: string) => {
    setOpenYears((prev) => ({ ...prev, [year]: !prev[year] }));
  };

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers className="size-4 shrink-0 text-primary" />
          <h3 className="text-xs font-semibold sm:text-sm">Monthly TagLog Partitions</h3>
        </div>
        <Badge variant="secondary" className="text-[10px]">
          {yearGroups.length} year{yearGroups.length === 1 ? "" : "s"} • {partitionCount} months
        </Badge>
      </div>

      <div className="max-h-105 divide-y overflow-y-auto">
        {yearGroups.length === 0 ? (
          <p className="py-10 text-center text-xs text-muted-foreground">No monthly partitions found yet.</p>
        ) : (
          yearGroups.map((group) => {
            const isOpen = Boolean(openYears[group.year]);
            return (
              <div key={group.year}>
                <button
                  type="button"
                  onClick={() => toggleYear(group.year)}
                  className="flex w-full items-center justify-between gap-2 bg-muted/30 px-4 py-2.5 text-left transition-colors hover:bg-muted/60"
                >
                  <div className="flex items-center gap-2">
                    {isOpen ? <ChevronDown className="size-4 text-muted-foreground" /> : <ChevronRight className="size-4 text-muted-foreground" />}
                    <span className="text-sm font-semibold">{group.year}</span>
                    <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                      {group.months.length} month
                    </Badge>
                    {group.hasInProgress && (
                      <Badge variant="outline" className="h-4 border-primary/30 bg-primary/10 px-1.5 text-[9px] text-primary">
                        Active
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] tabular-nums">
                    <span className="hidden text-muted-foreground sm:inline">{group.totalRows.toLocaleString()} rows</span>
                    <span className="font-semibold">{formatBytes(group.totalBytes)}</span>
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y border-t bg-card">
                    {group.months.map((p) => {
                      const pct = Math.max(2, (p.sizeBytes / maxBytes) * 100);
                      return (
                        <div key={p.tableName} className="space-y-1.5 py-2.5 pl-10 pr-4">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="font-medium">{p.monthLabel}</span>
                              {p.inProgress && (
                                <Badge variant="outline" className="h-4 border-primary/30 bg-primary/10 px-1.5 text-[9px] text-primary">
                                  In Progress
                                </Badge>
                              )}
                              <span className="hidden truncate font-mono text-[10px] text-muted-foreground xl:inline">{p.tableName}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-3 text-[11px] tabular-nums">
                              <span className="text-muted-foreground">{p.estimatedRows.toLocaleString()} rows</span>
                              <span className="w-16 text-right font-semibold">{formatBytes(p.sizeBytes)}</span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full transition-all ${p.inProgress ? "bg-primary" : "bg-primary/60"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
