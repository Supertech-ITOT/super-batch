"use client";

import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarClock, ChevronDown, ChevronRight, Database, HardDrive, Layers, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { showApiError } from "@/common/lib/show-api-error";
import { PartitionStorage } from "../types/storage.types";
import { useStorageStatus, useUpdateStorageRetention } from "../hooks/use-storage";

const RETENTION_OPTIONS = [
  { value: 3, label: "3 Months" },
  { value: 6, label: "6 Months" },
  { value: 12, label: "1 Year" },
  { value: 24, label: "2 Years" },
  { value: 36, label: "3 Years" },
];

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
}

function formatDateTime(value: string | null): string {
  if (!value) return "Not run yet";
  try {
    return format(parseISO(value), "dd MMM yyyy, hh:mm a");
  } catch {
    return value;
  }
}

interface YearGroup {
  year: string;
  totalBytes: number;
  totalRows: number;
  hasInProgress: boolean;
  months: PartitionStorage[];
}

export default function StorageView() {
  const { data, isLoading } = useStorageStatus();
  const { mutateAsync: saveRetention, isPending: isSaving } = useUpdateStorageRetention();
  const [selectedMonths, setSelectedMonths] = useState<number>(12);
  const currentYear = String(new Date().getFullYear());
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({ [currentYear]: true });

  useEffect(() => {
    if (data?.retentionMonths) {
      setSelectedMonths(data.retentionMonths);
    }
  }, [data?.retentionMonths]);

  const yearGroups = useMemo<YearGroup[]>(() => {
    const partitions = data?.partitions ?? [];
    const grouped = new Map<string, PartitionStorage[]>();
    for (const p of partitions) {
      const year = p.periodStart.slice(0, 4);
      const list = grouped.get(year) ?? [];
      list.push(p);
      grouped.set(year, list);
    }

    return Array.from(grouped.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([year, months]) => ({
        year,
        months,
        totalBytes: months.reduce((sum, m) => sum + m.sizeBytes, 0),
        totalRows: months.reduce((sum, m) => sum + m.estimatedRows, 0),
        hasInProgress: months.some((m) => m.inProgress),
      }));
  }, [data?.partitions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        Loading storage settings...
      </div>
    );
  }

  const dbBytes = data?.databaseSizeBytes ?? 0;
  const tagLogBytes = data?.totalSizeBytes ?? 0;
  const otherBytes = Math.max(0, dbBytes - tagLogBytes);
  const tagLogShare = dbBytes > 0 ? Math.min(100, (tagLogBytes / dbBytes) * 100) : 0;

  const partitions = data?.partitions ?? [];
  const maxBytes = Math.max(1, ...partitions.map((p) => p.sizeBytes));
  const isDirty = Boolean(data && selectedMonths !== data.retentionMonths);

  const toggleYear = (year: string) => {
    setOpenYears((prev) => ({ ...prev, [year]: !prev[year] }));
  };

  const handleSave = async () => {
    try {
      await saveRetention(selectedMonths);
      toast.success("Data retention policy updated.");
    } catch (error) {
      showApiError(error);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Compact Policy Bar */}
      <div className="rounded-2xl border bg-card px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Database className="size-4 text-primary shrink-0" />
            <h2 className="text-sm font-semibold sm:text-base">Storage & Data Retention</h2>
          </div>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
            <CalendarClock className="size-3 shrink-0" />
            Auto-cleanup daily at 02:00 AM • Last run:{" "}
            <span className="font-medium text-foreground">{formatDateTime(data?.lastCleanupAt ?? null)}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Select value={String(selectedMonths)} onValueChange={(v) => setSelectedMonths(Number(v))}>
            <SelectTrigger className="h-8 w-32 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RETENTION_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={String(opt.value)} className="text-xs">
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button size="sm" onClick={handleSave} disabled={!isDirty || isSaving} className="h-8 gap-1.5 text-xs text-white">
            {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            Save
          </Button>
        </div>
      </div>

      {/* Compact Storage Summary (SuperBatch DB vs TagLog) */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground truncate">SuperBatch DB</p>
            <p className="text-base font-bold tabular-nums">{formatBytes(dbBytes)}</p>
            <p className="text-[10px] text-muted-foreground truncate">Other: {formatBytes(otherBytes)}</p>
          </div>
          <HardDrive className="size-4.5 text-primary shrink-0" />
        </div>

        <div className="rounded-xl border bg-card p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground truncate">TagLog Storage</p>
            <p className="text-base font-bold tabular-nums">{formatBytes(tagLogBytes)}</p>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 truncate">{tagLogShare.toFixed(1)}% of DB</p>
          </div>
          <Database className="size-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        </div>

        <div className="rounded-xl border bg-card p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground truncate">TagLog Readings</p>
            <p className="text-base font-bold tabular-nums">{(data?.totalEstimatedRows ?? 0).toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground truncate">Estimated rows</p>
          </div>
          <Database className="size-4.5 text-blue-600 dark:text-blue-400 shrink-0" />
        </div>

        <div className="rounded-xl border bg-card p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-muted-foreground truncate">Monthly Chunks</p>
            <p className="text-base font-bold tabular-nums">{partitions.length}</p>
            <p className="text-[10px] text-muted-foreground truncate">Range partitions</p>
          </div>
          <Layers className="size-4.5 text-violet-600 dark:text-violet-400 shrink-0" />
        </div>
      </div>

      {/* Share Bar: TagLog vs Other DB Tables */}
      <div className="rounded-xl border bg-card px-4 py-3 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="font-semibold">Database Space Split</span>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            TagLog {formatBytes(tagLogBytes)} • Other {formatBytes(otherBytes)}
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
          <div className="bg-emerald-500 transition-all" style={{ width: `${tagLogShare}%` }} />
          <div className="bg-primary/40 flex-1" />
        </div>
        <p className="text-[11px] text-muted-foreground">
          It&apos;s a quick glance to see whether historical tag logging (tag_log) is starting to dominate your database disk usage and whether you
          should lower your retention period (e.g., from 1 Year to 6 Months or 3 Months).
        </p>
      </div>

      {/* Collapsible Year-Grouped Monthly Partitions */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="border-b px-4 py-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold sm:text-sm">Monthly TagLog Partitions</h3>
          <Badge variant="secondary" className="text-[10px]">
            {yearGroups.length} year(s) • {partitions.length} months
          </Badge>
        </div>

        <div className="divide-y">
          {yearGroups.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">No monthly partitions found yet.</p>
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
                        {group.months.length} month{group.months.length === 1 ? "" : "s"}
                      </Badge>
                      {group.hasInProgress && (
                        <Badge variant="outline" className="h-4 px-1.5 text-[9px] text-emerald-600 border-emerald-500/30 bg-emerald-500/10">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] tabular-nums">
                      <span className="text-muted-foreground hidden sm:inline">{group.totalRows.toLocaleString()} rows</span>
                      <span className="font-semibold">{formatBytes(group.totalBytes)}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="divide-y border-t bg-card">
                      {group.months.map((p) => {
                        const pct = Math.max(2, (p.sizeBytes / maxBytes) * 100);
                        return (
                          <div key={p.tableName} className="pl-10 pr-4 py-2 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-medium">{p.monthLabel}</span>
                                {p.inProgress && (
                                  <Badge variant="outline" className="h-4 px-1.5 text-[9px] text-emerald-600 border-emerald-500/30 bg-emerald-500/10">
                                    In Progress
                                  </Badge>
                                )}
                                <span className="hidden sm:inline font-mono text-[10px] text-muted-foreground truncate">{p.tableName}</span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0 tabular-nums text-[11px]">
                                <span className="text-muted-foreground">{p.estimatedRows.toLocaleString()} rows</span>
                                <span className="font-semibold w-18 text-right">{formatBytes(p.sizeBytes)}</span>
                              </div>
                            </div>
                            <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                              <div className={`h-full rounded-full ${p.inProgress ? "bg-emerald-500" : "bg-primary"}`} style={{ width: `${pct}%` }} />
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
    </div>
  );
}
