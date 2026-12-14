import { DOWNLOAD_STATUS_CONFIG } from "../constants";
import type { DownloadStatus } from "../types";

type Props = {
  status: DownloadStatus;
};

export function DownloadStatusIndicator({ status }: Props) {
  const { icon: Icon, label, color } = DOWNLOAD_STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-1.5">
      <Icon className={`size-3 shrink-0 ${color} ${status === "progressing" ? "animate-spin" : ""}`} />

      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
