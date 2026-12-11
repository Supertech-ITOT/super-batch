import { ipcMain } from "electron";

import {
    minimizeMainWindow,
    toggleMaximizeMainWindow,
    closeMainWindow,
    reloadMainWindow,
    isMainWindowMaximized,
} from "../window/window-manager";

export function registerIpcHandlers(): void {
    ipcMain.removeAllListeners("window:minimize");
    ipcMain.removeAllListeners("window:maximize");
    ipcMain.removeAllListeners("window:close");
    ipcMain.removeAllListeners("window:refresh");
    ipcMain.removeHandler("window:isMaximized");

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
}