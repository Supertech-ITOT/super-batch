"use client";

import { Activity, Database, HardDrive, Layers } from "lucide-react";
import { formatBytes } from "../utils/storage.utils";

interface StorageSummaryCardsProps {
  dbBytes: number;
  tagLogBytes: number;
  otherBytes: number;
  tagLogShare: number;
  totalEstimatedRows: number;
  partitionCount: number;
  yearCount: number;
}

export function StorageSummaryCards({
  dbBytes,
  tagLogBytes,
  otherBytes,
  tagLogShare,
  totalEstimatedRows,
  partitionCount,
  yearCount,
}: StorageSummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-muted-foreground">SuperBatch DB</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums">{formatBytes(dbBytes)}</p>
          <p className="truncate text-[10px] text-muted-foreground">Other tables: {formatBytes(otherBytes)}</p>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <HardDrive className="size-4.5" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-muted-foreground">TagLog Storage</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums">{formatBytes(tagLogBytes)}</p>
          <p className="truncate text-[10px] font-medium text-primary">{tagLogShare.toFixed(1)}% of total DB</p>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Database className="size-4.5" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-muted-foreground">TagLog Readings</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums">{totalEstimatedRows.toLocaleString()}</p>
          <p className="truncate text-[10px] text-muted-foreground">Estimated rows</p>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
          <Activity className="size-4.5" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-muted-foreground">Monthly Chunks</p>
          <p className="mt-0.5 text-lg font-bold tracking-tight tabular-nums">{partitionCount}</p>
          <p className="truncate text-[10px] text-muted-foreground">
            {yearCount} year{yearCount === 1 ? "" : "s"} partitioned
          </p>
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
          <Layers className="size-4.5" />
        </div>
      </div>
    </div>
  );
}
