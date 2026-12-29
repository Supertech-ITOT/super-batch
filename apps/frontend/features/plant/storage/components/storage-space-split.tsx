"use client";

import { formatBytes } from "../utils/storage.utils";

interface StorageSpaceSplitProps {
  tagLogBytes: number;
  otherBytes: number;
  tagLogShare: number;
  otherShare: number;
}

export function StorageSpaceSplit({
  tagLogBytes,
  otherBytes,
  tagLogShare,
  otherShare,
}: StorageSpaceSplitProps) {
  return (
    <div className="space-y-2 rounded-xl border bg-card px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">Database Space Split</span>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground tabular-nums">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" />
            TagLog {formatBytes(tagLogBytes)} ({tagLogShare.toFixed(1)}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary/30" />
            Other {formatBytes(otherBytes)} ({otherShare.toFixed(1)}%)
          </span>
        </div>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="bg-primary transition-all duration-300" style={{ width: `${tagLogShare}%` }} />
        <div className="flex-1 bg-primary/25 transition-all duration-300" />
      </div>
      <p className="text-[11px] text-muted-foreground">
        It&apos;s a quick glance to see whether historical tag logging (<code className="font-mono">tag_log</code>) is starting to dominate your
        database disk usage and whether you should lower your retention period (e.g., from 1 Year to 6 Months or 3 Months).
      </p>
    </div>
  );
}
