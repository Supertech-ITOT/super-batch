"use client";

import { useState } from "react";
import { Archive, Download, FolderOpen, HardDrive, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import ConfirmDialog from "@/common/components/form/confirm-dialog";
import { showApiError } from "@/common/lib/show-api-error";
import { ArchiveFile } from "../types/storage.types";
import { downloadDbBackupFile } from "../services/storage.service";
import { useCreateDbBackup, useDeleteDbBackup } from "../hooks/use-storage";
import { formatBytes, formatDateTime } from "../utils/storage.utils";

interface StorageBackupsCardProps {
  dbBackupDirectory: string;
  dbBackups: ArchiveFile[];
}

export function StorageBackupsCard({ dbBackupDirectory, dbBackups }: StorageBackupsCardProps) {
  const { mutateAsync: runDbBackup, isPending: isBackingUp } = useCreateDbBackup();
  const { mutateAsync: removeDbBackup } = useDeleteDbBackup();
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [deletingFile, setDeletingFile] = useState<string | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<string | null>(null);

  const handleDbBackup = async () => {
    try {
      await runDbBackup();
      toast.success("SuperBatch database backup created.");
    } catch (error) {
      showApiError(error);
    }
  };

  const handleDownloadBackup = async (fileName: string) => {
    try {
      setDownloadingFile(fileName);
      await downloadDbBackupFile(fileName);
    } catch (error) {
      showApiError(error);
    } finally {
      setDownloadingFile(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteFile) return;
    const fileName = confirmDeleteFile;
    try {
      setDeletingFile(fileName);
      await removeDbBackup(fileName);
      toast.success("Database backup deleted.");
      setConfirmDeleteFile(null);
    } catch (error) {
      showApiError(error);
    } finally {
      setDeletingFile(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Archive className="size-4 shrink-0 text-primary" />
          <h3 className="text-xs font-semibold sm:text-sm">SuperBatch Database Backups</h3>
          <Badge variant="outline" className="h-4 px-1.5 text-[9px] text-muted-foreground">
            Auto: 1st of month
          </Badge>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void handleDbBackup()}
          disabled={isBackingUp}
          className="h-7 gap-1.5 text-xs"
        >
          {isBackingUp ? <Loader2 className="size-3 animate-spin" /> : <Archive className="size-3" />}
          Backup DB Now
        </Button>
      </div>

      {dbBackupDirectory && (
        <div className="flex items-center gap-2 border-b bg-muted/20 px-4 py-2 text-[10px] text-muted-foreground">
          <FolderOpen className="size-3.5 shrink-0" />
          <span className="truncate font-mono" title={dbBackupDirectory}>
            {dbBackupDirectory}
          </span>
          <Badge variant="secondary" className="ml-auto shrink-0 text-[10px]">
            {dbBackups.length} backup{dbBackups.length === 1 ? "" : "s"}
          </Badge>
        </div>
      )}

      <div className="max-h-[380px] divide-y overflow-y-auto">
        {dbBackups.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-10 text-center">
            <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <HardDrive className="size-4" />
            </div>
            <p className="text-xs font-medium">No database backups yet</p>
            <p className="max-w-xs text-[11px] text-muted-foreground">
              Click <span className="font-medium text-foreground">Backup DB Now</span> to create a snapshot or wait for the scheduled monthly
              backup on the 1st at 01:30 AM.
            </p>
          </div>
        ) : (
          dbBackups.map((file) => {
            const isBusy = downloadingFile === file.fileName || deletingFile === file.fileName;
            return (
              <div
                key={file.fileName}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors hover:bg-muted/30"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-medium">{file.fileName}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    Backed up {formatDateTime(file.archivedAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="secondary" className="mr-1 text-[10px] font-medium tabular-nums">
                    {formatBytes(file.sizeBytes)}
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    title="Download database backup"
                    disabled={isBusy}
                    onClick={() => void handleDownloadBackup(file.fileName)}
                  >
                    {downloadingFile === file.fileName ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Download className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    title="Delete database backup"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteFile(file.fileName)}
                  >
                    {deletingFile === file.fileName ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteFile)}
        onClose={() => setConfirmDeleteFile(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete Database Backup"
        description={`Are you sure you want to permanently delete "${confirmDeleteFile ?? ""}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={Boolean(deletingFile)}
        dialogVariant="destructive"
      />
    </div>
  );
}
