import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electron", {
    minimize: () => ipcRenderer.send("window:minimize"),
    maximize: () => ipcRenderer.send("window:maximize"),
    close: () => ipcRenderer.send("window:close"),
    refresh: () => ipcRenderer.send("window:refresh"),
    isMaximized: () => ipcRenderer.invoke("window:isMaximized"),
});



contextBridge.exposeInMainWorld("downloads", {
    onUpdate: (callback: (download: any) => void) => {
        const listener = (_event: Electron.IpcRendererEvent, data: any) => {
            callback(data);
        };

        ipcRenderer.on("download:update", listener);

        return () => {
            ipcRenderer.removeListener("download:update", listener);
        };
    },

    cancel: (id: string) =>
        ipcRenderer.invoke("download:cancel", id),

    open: (id: string) =>
        ipcRenderer.invoke("download:open", id),

    showFolder: (id: string) =>
        ipcRenderer.invoke("download:show-folder", id),
});

contextBridge.exposeInMainWorld("desktopSettings", {
    get: () => ipcRenderer.invoke("desktop-settings:get"),
    update: (partial: { minimizeToTray?: boolean; autoLaunch?: boolean }) =>
        ipcRenderer.invoke("desktop-settings:update", partial),
});
