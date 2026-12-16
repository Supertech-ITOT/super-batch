
import {
    AlertCircle,
    Ban,
    CheckCircle2,
    Loader2,
} from "lucide-react";

import type { DownloadStatus, DownloadStatusConfig } from "./types";

export const DOWNLOAD_STATUS_CONFIG: Record<
    DownloadStatus,
    DownloadStatusConfig
> = {
    progressing: {
        icon: Loader2,
        label: "Downloading",
        color: "text-blue-500",
    },
    cancelled: {
        icon: Ban,
        label: "Cancelled",
        color: "text-muted-foreground",
    },
    interrupted: {
        icon: AlertCircle,
        label: "Interrupted",
        color: "text-destructive",
    },
    completed: {
        icon: CheckCircle2,
        label: "Completed",
        color: "text-primary",
    },
};
