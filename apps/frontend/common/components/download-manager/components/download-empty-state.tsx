import { Download } from "lucide-react";

export function DownloadEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="mb-2 rounded-full bg-muted p-3">
        <Download className="h-6 w-6 text-muted-foreground" />
      </div>

      <p className="text-xs font-medium">No downloads yet</p>

      <p className="mt-1 text-[11px] text-muted-foreground">Your downloaded files will appear here.</p>
    </div>
  );
}
