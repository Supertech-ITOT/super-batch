import { BrowserWindow, Menu } from "electron";
import path from "path";
import { configureDevTools } from "../devtools";
import { FRONTEND_URL, splashPath, isDev } from "../config";
import { getDesktopSettings } from "../settings/desktop-settings";
import { isAppQuitting } from "./tray-manager";

let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;

let isNavigationReady = false;
let pendingUrl: string | null = null;

export function getMainWindow(): BrowserWindow | null {
    return mainWindow;
}

export function showMainWindow(): void {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (!isNavigationReady) return;

    if (mainWindow.isMinimized()) {
        mainWindow.restore();
    }

    mainWindow.show();
    mainWindow.focus();
}

export async function navigateToUrl(url: string): Promise<void> {
    if (
        !mainWindow ||
        mainWindow.isDestroyed() ||
        !isNavigationReady
    ) {
        pendingUrl = url;
        return;
    }

    try {
        await mainWindow.loadURL(url);
        showMainWindow();
    } catch (error) {
        console.error("Failed to navigate:", error);
    }
}

export function createWindow(initialUrl?: string): void {
    splashWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        frame: false,
        alwaysOnTop: true,
        resizable: false,
        maximizable: false,
        minimizable: false,
        movable: false,
        closable: false,
        webPreferences: {
            nodeIntegration: false,
        },
    });

    void splashWindow.loadFile(splashPath);

    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        frame: false,
        titleBarStyle: "hidden",
        autoHideMenuBar: true,
        backgroundColor: "#0f172a",
        show: false,
        webPreferences: {
            preload: path.join(__dirname, "..", "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
            devTools: isDev,
        },
    });

    configureDevTools(mainWindow);

    Menu.setApplicationMenu(null);

    void mainWindow.loadURL(initialUrl ?? FRONTEND_URL).catch((error) => {
        console.error("Failed to load frontend:", error);
    });

    mainWindow.once("ready-to-show", () => {
        setTimeout(() => {
            if (splashWindow && !splashWindow.isDestroyed()) {
                splashWindow.destroy();
            }

            isNavigationReady = true;
            showMainWindow();

            if (pendingUrl) {
                const url = pendingUrl;
                pendingUrl = null;
                void navigateToUrl(url);
            }
        }, 5000);
    });

    mainWindow.on("close", (event) => {
        if (!isAppQuitting() && getDesktopSettings().minimizeToTray) {
            event.preventDefault();
            mainWindow?.hide();
        }
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
        isNavigationReady = false;
    });
}

export function closeMainWindow(): void {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.close();
    }
}

export function reloadMainWindow(): void {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.reload();
    }
}

export function minimizeMainWindow(): void {
    mainWindow?.minimize();
}

export function toggleMaximizeMainWindow(): void {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow.maximize();
    }
}

export function isMainWindowMaximized(): boolean {
    return mainWindow?.isMaximized() ?? false;
}