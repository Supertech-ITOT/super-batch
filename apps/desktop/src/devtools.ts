
import { BrowserWindow } from "electron";
import { isDev } from "./config";

export function configureDevTools(window: BrowserWindow) {
    if (!isDev) return;

    window.webContents.on("devtools-opened", () => {
        const devToolsWindow = BrowserWindow.getAllWindows().find(
            (win) => win.webContents !== window.webContents &&
                win.webContents.getURL().startsWith("devtools://")
        );

        devToolsWindow?.setAlwaysOnTop(true);
        devToolsWindow?.setVisibleOnAllWorkspaces(true);
    });

    window.webContents.on("before-input-event", (event, input) => {
        if (
            input.control &&
            input.shift &&
            input.key.toLowerCase() === "i" &&
            input.type === "keyDown"
        ) {
            event.preventDefault();

            if (window.webContents.isDevToolsOpened()) {
                window.webContents.closeDevTools();
            } else {
                window.webContents.openDevTools({ mode: "detach" });
            }
        }
    });
}
