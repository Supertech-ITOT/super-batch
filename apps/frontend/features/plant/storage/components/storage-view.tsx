"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { showApiError } from "@/common/lib/show-api-error";
import { useStorageStatus, useUpdateStorageRetention } from "../hooks/use-storage";
import { groupPartitionsByYear } from "../utils/storage.utils";
import { StoragePolicyBar } from "./storage-policy-bar";
import { StorageSummaryCards } from "./storage-summary-cards";
import { StorageSpaceSplit } from "./storage-space-split";
import { StoragePartitionsCard } from "./storage-partitions-card";
import { StorageBackupsCard } from "./storage-backups-card";

export default function StorageView() {
  const { data, isLoading, isError, refetch } = useStorageStatus();
  const { mutateAsync: saveRetention, isPending: isSaving } = useUpdateStorageRetention();
  const [selectedMonths, setSelectedMonths] = useState<number>(12);

  useEffect(() => {
    if (data) {
      setSelectedMonths(data.retentionMonths);
    }
  }, [data]);

  const yearGroups = useMemo(() => groupPartitionsByYear(data?.partitions ?? []), [data?.partitions]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" />
        Loading storage settings...
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-card px-6 py-16 text-center">
        <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold">Failed to load storage & retention status</p>
          <p className="text-xs text-muted-foreground">Please verify the backend service is running and try again.</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void refetch()} className="gap-1.5 text-xs">
          <RefreshCw className="size-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  const dbBytes = data?.databaseSizeBytes ?? 0;
  const tagLogBytes = data?.totalSizeBytes ?? 0;
  const otherBytes = Math.max(0, dbBytes - tagLogBytes);
  const tagLogShare = dbBytes > 0 ? Math.min(100, (tagLogBytes / dbBytes) * 100) : 0;
  const otherShare = Math.max(0, 100 - tagLogShare);

  const partitions = data?.partitions ?? [];
  const maxBytes = Math.max(1, ...partitions.map((p) => p.sizeBytes));
  const isDirty = Boolean(data && selectedMonths !== data.retentionMonths);

  const handleSave = async () => {
    try {
      await saveRetention({ retentionMonths: selectedMonths });
      toast.success("Data retention policy updated.");
    } catch (error) {
      showApiError(error);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <StoragePolicyBar
        lastCleanupAt={data?.lastCleanupAt ?? null}
        selectedMonths={selectedMonths}
        onSelectMonths={setSelectedMonths}
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={() => void handleSave()}
      />

      <StorageSummaryCards
        dbBytes={dbBytes}
        tagLogBytes={tagLogBytes}
        otherBytes={otherBytes}
        tagLogShare={tagLogShare}
        totalEstimatedRows={data?.totalEstimatedRows ?? 0}
        partitionCount={partitions.length}
        yearCount={yearGroups.length}
      />

      <StorageSpaceSplit
        tagLogBytes={tagLogBytes}
        otherBytes={otherBytes}
        tagLogShare={tagLogShare}
        otherShare={otherShare}
      />

      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <StoragePartitionsCard
          yearGroups={yearGroups}
          partitionCount={partitions.length}
          maxBytes={maxBytes}
        />
        <StorageBackupsCard
          dbBackupDirectory={data?.dbBackupDirectory ?? ""}
          dbBackups={data?.dbBackups ?? []}
        />
      </div>
    </div>
  );
}
