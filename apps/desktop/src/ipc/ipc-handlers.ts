import { ipcMain } from "electron";

import {
    minimizeMainWindow,
    toggleMaximizeMainWindow,
    closeMainWindow,
    reloadMainWindow,
    isMainWindowMaximized,
} from "../window/window-manager";
import { cancelDownload, openDownloadedFile, showDownloadFolder } from "../window/download-manager";

export function registerIpcHandlers(): void {
    ipcMain.removeAllListeners("window:minimize");
    ipcMain.removeAllListeners("window:maximize");
    ipcMain.removeAllListeners("window:close");
    ipcMain.removeAllListeners("window:refresh");
    ipcMain.removeHandler("window:isMaximized");

    ipcMain.removeHandler("download:cancel");
    ipcMain.removeHandler("download:open");
    ipcMain.removeHandler("download:show-folder");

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
}