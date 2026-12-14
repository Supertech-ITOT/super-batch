"use client";

import { Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/common/components/ui/dropdown-menu";
import { Button } from "@/common/components/ui/button";
import { useDownloads } from "./hooks/use-downloads";
import { DownloadHeader } from "./components/download-header";
import { DownloadItem } from "./components/download-item";
import { DownloadEmptyState } from "./components/download-empty-state";

export function DownloadManager() {
  const { downloads, activeCount, clearHistory, openDownload, showDownloadFolder, cancelDownload } = useDownloads();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Downloads">
          <Download className="h-5 w-5" />
          {activeCount > 0 && (
            <span className="absolute -right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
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
