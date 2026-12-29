"use client";

import { AlertTriangle, ArrowRight, Download, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/dialog";
import { UpdateProgress, UpdateStatus } from "@/common/types/electron";

interface UpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: UpdateStatus;
  progress: UpdateProgress | null;
  isUpdating: boolean;
  error: string | null;
  onConfirmUpdate: () => void;
}

function formatSize(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function UpdateDialog({
  open,
  onOpenChange,
  status,
  progress,
  isUpdating,
  error,
  onConfirmUpdate,
}: UpdateDialogProps) {
  const sizeLabel = formatSize(status.assetSize);
  const progressLabel =
    progress?.status === "verifying"
      ? "Verifying installer..."
      : progress?.status === "launching"
      ? "Launching installer..."
      : progress
      ? `Downloading update... ${progress.percent}%`
      : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isUpdating) onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={!isUpdating} className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="size-4.5" />
            </div>
            <div>
              <DialogTitle className="text-base">Update Available</DialogTitle>
              <DialogDescription className="text-xs">
                A new version of SuperBatch is ready to install.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {/* Version comparison */}
          <div className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 px-4 py-3">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Current
              </p>
              <p className="font-mono text-sm font-semibold">v{status.currentVersion}</p>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 text-right">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                New Version
              </p>
              <div className="flex items-center justify-end gap-1.5">
                <p className="font-mono text-sm font-semibold text-primary">
                  v{status.latestVersion}
                </p>
                {sizeLabel && (
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px] tabular-nums">
                    {sizeLabel}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Warning message */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">
              Installing this update will briefly close SuperBatch and restart its background
              services. Your configuration, database, and license data will be preserved. Please
              save any unsaved work before continuing.
            </p>
          </div>

          {/* Release notes */}
          {status.releaseNotes && (
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-muted-foreground">What&apos;s New</p>
              <div className="max-h-36 overflow-y-auto rounded-xl border bg-muted/20 p-3 text-xs whitespace-pre-wrap text-foreground/90">
                {status.releaseNotes}
              </div>
            </div>
          )}

          {/* Download progress */}
          {isUpdating && progress && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{progressLabel}</span>
                <span className="tabular-nums">{progress.percent}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isUpdating}
            onClick={() => onOpenChange(false)}
          >
            Later
          </Button>
          <Button
            size="sm"
            disabled={isUpdating}
            onClick={onConfirmUpdate}
            className="gap-1.5 text-white"
          >
            {isUpdating ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Download className="size-3.5" />
                Download & Install
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
