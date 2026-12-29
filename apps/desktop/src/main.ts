import { app } from "electron";
import path from "path";
import { PROTOCOL, isDev } from "./config";
import { createWindow } from "./window/window-manager";
import { registerIpcHandlers } from "./ipc/ipc-handlers";
import { getInitialDeepLink, handleDeepLink, handleSecondInstance, } from "./deep-links/deep-link-handler";
import { parseDeepLink } from "./deep-links/deep-link.parser";
import { registerDownloadEvents } from "./window/download-manager";
import { createTray, destroyTray, isAppQuitting, setQuitting } from "./window/tray-manager";
import { applyAutoLaunch, getDesktopSettings } from "./settings/desktop-settings";
import { startUpdateScheduler, stopUpdateScheduler } from "./updater/update-manager";
import { configureGpu } from "./gpu";
configureGpu();

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  if (isDev && process.argv[1]) {
    app.setAsDefaultProtocolClient(PROTOCOL, process.execPath, [
      path.resolve(process.argv[1]),
    ]);
  } else {
    app.setAsDefaultProtocolClient(PROTOCOL);
  }

  app.on("second-instance", (_event, argv) => {
    handleSecondInstance(argv);
  });

  app.on("open-url", (event, url) => {
    event.preventDefault();
    handleDeepLink(url);
  });

  const initialDeepLink = getInitialDeepLink(process.argv);
  const parsedInitialLink = initialDeepLink
    ? parseDeepLink(initialDeepLink)
    : null;

  app.whenReady().then(() => {
    const settings = getDesktopSettings();
    applyAutoLaunch(settings.autoLaunch);
    registerIpcHandlers();
    registerDownloadEvents();
    createTray();
    createWindow(parsedInitialLink?.url);
    startUpdateScheduler();
  });

  app.on("before-quit", () => {
    stopUpdateScheduler();
    setQuitting(true);
    destroyTray();
  });

  app.on("window-all-closed", () => {
    if (!isAppQuitting() && getDesktopSettings().minimizeToTray) {
      return;
    }
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}