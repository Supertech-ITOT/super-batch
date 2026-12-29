import { DownloadRecord } from "./window/download-manager";
import { DesktopSettings } from "./settings/desktop-settings";
import { UpdateProgress, UpdateStatus } from "./updater/update-manager";

export { };

declare global {
    interface Window {
        electron: {
            minimize(): void;
            maximize(): void;
            close(): void;
            refresh(): void;
            isMaximized(): Promise<boolean>;
        };
        downloads: {
            onUpdate: (
                callback: (download: DownloadRecord) => void
            ) => () => void;

            cancel: (id: string) => Promise<void>;
            open: (id: string) => Promise<string>;
            showFolder: (id: string) => Promise<void>;
        };
        desktopSettings: {
            get: () => Promise<DesktopSettings>;
            update: (partial: Partial<DesktopSettings>) => Promise<DesktopSettings>;
        };
        appUpdater: {
            getStatus: () => Promise<UpdateStatus>;
            checkNow: () => Promise<UpdateStatus>;
            downloadAndInstall: () => Promise<void>;
            onUpdateStatus: (callback: (status: UpdateStatus) => void) => () => void;
            onProgress: (callback: (progress: UpdateProgress) => void) => () => void;
        };
    }
}