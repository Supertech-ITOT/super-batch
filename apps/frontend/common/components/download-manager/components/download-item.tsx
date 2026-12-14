import { File, FileCheck, FolderOpen, X } from "lucide-react";

import { Button } from "@/common/components/ui/button";
import { Progress } from "@/common/components/ui/progress";

import { DownloadStatusIndicator } from "./download-status";
import { formatBytes } from "../utils/format-bytes";
import type { DownloadRecord } from "../types";

type Props = {
  download: DownloadRecord;
  onOpen: (id: string) => void;
  onShowFolder: (id: string) => void;
  onCancel: (id: string) => void;
};

export function DownloadItem({ download, onOpen, onShowFolder, onCancel }: Props) {
  const isProgressing = download.status === "progressing";
  const isCompleted = download.status === "completed";

  return (
    <div className="group flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-muted/60">
      {/* File Icon */}
      <div className="shrink-0 rounded-md bg-background border p-2">
        {isCompleted ? <FileCheck className="h-4 w-4 text-primary" /> : <File className="h-4 w-4 text-muted-foreground" />}
      </div>

      {/* File Details */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium" title={download.filename}>
          {download.filename}
        </p>

        {isProgressing ? (
          <>
            <Progress value={download.progress} className="h-1" />

            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11px] text-muted-foreground">
                {formatBytes(download.receivedBytes)}
                {download.totalBytes > 0 && ` / ${formatBytes(download.totalBytes)}`}
              </span>

              <span className="shrink-0 text-[11px] font-medium">{download.progress}%</span>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <DownloadStatusIndicator status={download.status} />

            {isCompleted && download.totalBytes > 0 && (
              <span className="text-[11px] text-muted-foreground">· {formatBytes(download.totalBytes)}</span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-0.5">
        {isProgressing ? (
          <Button variant="ghost" size="icon" className="h-7 w-7" title="Cancel download" onClick={() => onCancel(download.id)}>
            <X className="h-3.5 w-3.5" />
          </Button>
        ) : isCompleted ? (
          <>
            <Button variant="ghost" size="icon" className="h-7 w-7" title="Open file" onClick={() => onOpen(download.id)}>
              <FileCheck className="h-3.5 w-3.5" />
            </Button>

            <Button variant="ghost" size="icon" className="h-7 w-7" title="Show in folder" onClick={() => onShowFolder(download.id)}>
              <FolderOpen className="h-3.5 w-3.5" />
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
