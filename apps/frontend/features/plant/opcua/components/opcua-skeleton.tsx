import { Skeleton } from "@/common/components/ui/skeleton";

export default function OpcUaServerConfigSkeleton() {
  return (
    <div className="w-full max-w-105 rounded-xl border bg-card shadow-sm">
      {/* Header Separator */}
      <div className="px-4">
        <Skeleton className="h-px w-3/4 mx-auto" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3 min-w-0 w-full">
          <Skeleton className="h-6 w-6 rounded-md shrink-0" />
          <Skeleton className="h-6 w-40 rounded-md" />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </div>

      {/* Header Separator */}
      <div className="px-4">
        <Skeleton className="h-px w-3/4 mx-auto" />
      </div>

      {/* Server Details */}
      <div className="p-4 space-y-5">
        {/* Endpoint */}
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-28 shrink-0" />
          <Skeleton className="h-6 w-36 rounded-md" />
        </div>

        {/* Authentication */}
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-28 shrink-0" />
          <Skeleton className="h-5 w-28 rounded-md" />
        </div>

        {/* Username */}
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-24 shrink-0" />
          <Skeleton className="h-4 w-24" />
        </div>

        {/* Security Policy */}
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-28 shrink-0" />
          <Skeleton className="h-5 w-28 rounded-md" />
        </div>
      </div>

      {/* Footer Separator */}
      <div className="px-4">
        <Skeleton className="h-px w-3/4 mx-auto" />
      </div>

      {/* Footer */}
      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        {/* Created At */}
        <div className="space-y-2 min-w-0">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-32" />
        </div>

        {/* Updated At */}
        <div className="space-y-2 min-w-0 pl-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    </div>
  );
}
