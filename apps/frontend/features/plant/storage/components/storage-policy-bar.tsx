"use client";

import { CalendarClock, Database, Loader2, Save } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { formatDateTime, RETENTION_OPTIONS } from "../utils/storage.utils";

interface StoragePolicyBarProps {
  lastCleanupAt: string | null;
  selectedMonths: number;
  onSelectMonths: (months: number) => void;
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
}

export function StoragePolicyBar({
  lastCleanupAt,
  selectedMonths,
  onSelectMonths,
  isDirty,
  isSaving,
  onSave,
}: StoragePolicyBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Database className="size-3.5" />
          </div>
          <h2 className="text-sm font-semibold sm:text-base">Storage & Data Retention</h2>
          <Badge variant="outline" className="h-5 gap-1 px-2 text-[10px] font-medium text-muted-foreground">
            <CalendarClock className="size-3" />
            Last cleanup: {formatDateTime(lastCleanupAt)}
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground sm:pl-9">
          Expired monthly <code className="font-mono">tag_log</code> partitions are automatically cleaned up daily at 02:00 AM.
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Select value={String(selectedMonths)} onValueChange={(v) => onSelectMonths(Number(v))}>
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

        <Button size="sm" onClick={onSave} disabled={!isDirty || isSaving} className="h-8 gap-1.5 text-xs text-white">
          {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          Save
        </Button>
      </div>
    </div>
  );
}
