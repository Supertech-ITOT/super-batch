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

export function StoragePolicyBar({ lastCleanupAt, selectedMonths, onSelectMonths, isDirty, isSaving, onSave }: StoragePolicyBarProps) {
  return (
    <div className="flex shrink-0 flex-col gap-3 rounded-2xl border bg-card p-3 sm:flex-row sm:items-start sm:justify-between sm:p-4">
      <div className="flex min-w-0 gap-3">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border shadow sm:size-28">
          <Database className="size-8 text-primary sm:size-16" />
        </div>
        <div className="flex min-w-0 flex-col">
          <h1 className="font-bold text-lg uppercase tracking-wider text-primary sm:text-xl">Storage & Data Retention</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Expired monthly <code className="font-mono">tag_log</code> partitions are automatically cleaned up daily at 02:00 AM.
          </p>
          <Badge variant="outline" className="mt-1.5 h-5 w-fit gap-1 px-2 text-[10px] font-medium text-muted-foreground">
            <CalendarClock className="size-3 shrink-0" />
            Last cleanup: {formatDateTime(lastCleanupAt)}
          </Badge>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-center">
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
