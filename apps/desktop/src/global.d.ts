import { DownloadRecord } from "./window/download-manager";
import { DesktopSettings } from "./settings/desktop-settings";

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
    }
}