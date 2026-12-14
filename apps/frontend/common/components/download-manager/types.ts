
import type { LucideIcon } from "lucide-react";

export type DownloadStatus =
    | "progressing"
    | "completed"
    | "cancelled"
    | "interrupted";

export type DownloadRecord = {
    id: string;
    filename: string;
    receivedBytes: number;
    totalBytes: number;
    progress: number;
    status: DownloadStatus;
};

export type DownloadStatusConfig = {
    icon: LucideIcon;
    label: string;
    color: string;
};
