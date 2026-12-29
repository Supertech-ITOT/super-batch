import { ipcMain } from "electron";

import {
    minimizeMainWindow,
    toggleMaximizeMainWindow,
    closeMainWindow,
    reloadMainWindow,
    isMainWindowMaximized,
} from "../window/window-manager";
import { cancelDownload, openDownloadedFile, showDownloadFolder } from "../window/download-manager";
import {
    DesktopSettings,
    getDesktopSettings,
    updateDesktopSettings,
} from "../settings/desktop-settings";
import {
    checkForUpdates,
    downloadAndInstallUpdate,
    getUpdateStatus,
} from "../updater/update-manager";

export function registerIpcHandlers(): void {
    ipcMain.removeAllListeners("window:minimize");
    ipcMain.removeAllListeners("window:maximize");
    ipcMain.removeAllListeners("window:close");
    ipcMain.removeAllListeners("window:refresh");
    ipcMain.removeHandler("window:isMaximized");

    ipcMain.removeHandler("download:cancel");
    ipcMain.removeHandler("download:open");
    ipcMain.removeHandler("download:show-folder");

    ipcMain.removeHandler("desktop-settings:get");
    ipcMain.removeHandler("desktop-settings:update");

    ipcMain.removeHandler("updater:get-status");
    ipcMain.removeHandler("updater:check");
    ipcMain.removeHandler("updater:download-install");

    ipcMain.on("window:minimize", () => {
        minimizeMainWindow();
    });

    ipcMain.on("window:maximize", () => {
        toggleMaximizeMainWindow();
    });

    ipcMain.on("window:close", () => {
        closeMainWindow();
    });

    ipcMain.on("window:refresh", () => {
        reloadMainWindow();
    });

    ipcMain.handle("window:isMaximized", () => {
        return isMainWindowMaximized();
    });

    // Download handlers
    ipcMain.handle("download:cancel", (_event, id: string) => {
        cancelDownload(id);
    });

    ipcMain.handle("download:open", (_event, id: string) => {
        return openDownloadedFile(id);
    });

    ipcMain.handle("download:show-folder", (_event, id: string) => {
        showDownloadFolder(id);
    });

    // Desktop settings handlers
    ipcMain.handle("desktop-settings:get", () => {
        return getDesktopSettings();
    });

    ipcMain.handle(
        "desktop-settings:update",
        (_event, partial: Partial<DesktopSettings>) => {
            return updateDesktopSettings(partial);
        }
    );

    // App updater handlers
    ipcMain.handle("updater:get-status", () => {
        return getUpdateStatus();
    });

    ipcMain.handle("updater:check", () => {
        return checkForUpdates();
    });

    ipcMain.handle("updater:download-install", () => {
        return downloadAndInstallUpdate();
    });
}