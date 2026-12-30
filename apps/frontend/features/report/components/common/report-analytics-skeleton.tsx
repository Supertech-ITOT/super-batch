import { Skeleton } from "@/common/components/ui/skeleton";

export default function ReportAnalyticsSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-1 sm:p-2 w-full lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-hidden">
      {/* Header card */}
      <div className="space-y-3 shrink-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-72 max-w-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-md" />
            <Skeleton className="h-9 w-24 rounded-md" />
          </div>
        </div>

        {/* Quick View bar */}
        <div className="flex flex-wrap items-center gap-2 px-1">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-7 w-16 rounded-md" />
        </div>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl border bg-card p-4 space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Analytics Tabs + Chart card */}
      <div className="w-full rounded-2xl border bg-card px-4 py-3 flex flex-col gap-3 lg:flex-1 lg:min-h-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4.5 rounded" />
            <Skeleton className="h-5 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-8 w-20 rounded-md" />
          </div>
        </div>

        <div className="flex-1 min-h-65 rounded-xl border bg-muted/10 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-7 w-28 rounded-md" />
          </div>
          <Skeleton className="flex-1 w-full min-h-52 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
