"use client";

import { Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/common/components/ui/dropdown-menu";
import { useDownloads } from "./hooks/use-downloads";
import { DownloadHeader } from "./components/download-header";
import { DownloadItem } from "./components/download-item";
import { DownloadEmptyState } from "./components/download-empty-state";
import WindowControlButton from "../window-control-button";

export function DownloadManager() {
  const { downloads, activeCount, clearHistory, openDownload, showDownloadFolder, cancelDownload } = useDownloads();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <WindowControlButton icon={Download} label="Downloads" badgeCount={activeCount} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-90 p-0">
        <DownloadHeader totalCount={downloads.length} activeCount={activeCount} onClear={clearHistory} />
        <div className="max-h-80 overflow-y-auto p-2">
          {downloads.length === 0 ? (
            <DownloadEmptyState />
          ) : (
            <div className="space-y-1">
              {downloads.map((download) => (
                <DownloadItem
                  key={download.id}
                  download={download}
                  onOpen={openDownload}
                  onShowFolder={showDownloadFolder}
                  onCancel={cancelDownload}
                />
              ))}
            </div>
          )}
        </div>

        {downloads.length > 0 && (
          <div className="border-t px-3 py-2">
            <p className="text-center text-[11px] text-muted-foreground">Downloads are saved to your computer.</p>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
