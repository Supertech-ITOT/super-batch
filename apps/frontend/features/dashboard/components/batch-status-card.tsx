"use client";

import { BatchStatusConfig, BatchStatusCardResponse, InsightPeriod } from "../type/dashboard.types";
import { useGetBatchStatus } from "../hook/use-dashboard";
import { Skeleton } from "@/common/components/ui/skeleton";
import { Database } from "lucide-react";

function StatusCard({ data }: { data: BatchStatusCardResponse }) {
  const config = BatchStatusConfig[data.status];
  const Icon = config.icon;

  return (
    <div className="relative flex min-h-20 items-center overflow-hidden rounded-2xl border bg-card/60 p-3 shadow-sm backdrop-blur-xl sm:p-4">
      {/* Bottom-right status glow */}
      <div className={`pointer-events-none absolute -bottom-8 -right-8 size-24 rounded-full blur-3xl ${config.glowClass}`} />

      <div className="relative z-10 flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl border sm:size-11 ${config.bgClass}`}>
          <Icon className={`size-5 sm:size-5.5 ${config.iconClass}`} strokeWidth={2.5} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">{config.label}</p>
          <p className="mt-0.5 text-xl font-semibold leading-tight sm:text-2xl">{data.count}</p>
        </div>
      </div>
    </div>
  );
}

type prop = {
  period: InsightPeriod;
};

export default function BatchStatusCard({ period }: prop) {
  const { data, isLoading, isError } = useGetBatchStatus(period);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-20 rounded-2xl border bg-card p-4 shadow-sm" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-20 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 text-sm text-destructive">
        Failed to load batch status.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(155px,1fr))]">
      <div className="flex min-h-20 items-center rounded-2xl border bg-primary p-3 shadow-sm sm:p-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card sm:size-11">
            <Database className="size-5 text-primary sm:size-5.5" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white/90 sm:text-sm">Total Batches</p>
            <p className="mt-0.5 text-xl font-semibold leading-tight text-white sm:text-2xl">{data.totalBatches}</p>
          </div>
        </div>
      </div>

      {data.statuses.map((status) => (
        <StatusCard key={status.status} data={status} />
      ))}
    </div>
  );
}
