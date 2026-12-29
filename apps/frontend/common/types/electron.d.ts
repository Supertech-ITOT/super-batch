import { DownloadRecord } from "../../features/title-bar/download-manager/types";

export { };

export interface DesktopSettings {
    minimizeToTray: boolean;
    autoLaunch: boolean;
}

export interface UpdateStatus {
    available: boolean;
    currentVersion: string;
    latestVersion: string | null;
    releaseNotes: string | null;
    assetName: string | null;
    assetSize: number | null;
    publishedAt: string | null;
    downloadUrl: string | null;
}

export interface UpdateProgress {
    status: "downloading" | "verifying" | "launching" | "error";
    percent: number;
    receivedBytes: number;
    totalBytes: number;
    message?: string;
}

declare global {
    interface Window {
        electron?: {
            minimize(): void;
            maximize(): void;
            close(): void;
            refresh(): void;
            isMaximized(): Promise<boolean>;
        },
        downloads?: {
            onUpdate: (
                callback: (download: DownloadRecord) => void
            ) => () => void;

            cancel: (id: string) => Promise<void>;
            open: (id: string) => Promise<string>;
            showFolder: (id: string) => Promise<void>;
        },
        desktopSettings?: {
            get: () => Promise<DesktopSettings>;
            update: (partial: Partial<DesktopSettings>) => Promise<DesktopSettings>;
        };
        appUpdater?: {
            getStatus: () => Promise<UpdateStatus>;
            checkNow: () => Promise<UpdateStatus>;
            downloadAndInstall: () => Promise<void>;
            onUpdateStatus: (callback: (status: UpdateStatus) => void) => () => void;
            onProgress: (callback: (progress: UpdateProgress) => void) => () => void;
        };
    }
}