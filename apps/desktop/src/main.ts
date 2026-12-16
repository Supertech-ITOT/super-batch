import { app } from "electron";
import path from "path";
import { PROTOCOL, isDev } from "./config";
import { createWindow } from "./window/window-manager";
import { registerIpcHandlers } from "./ipc/ipc-handlers";
import { getInitialDeepLink, handleDeepLink, handleSecondInstance, } from "./deep-links/deep-link-handler";
import { parseDeepLink } from "./deep-links/deep-link.parser";
import { registerDownloadEvents } from "./window/download-manager";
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
    registerIpcHandlers();
    registerDownloadEvents();
    createWindow(parsedInitialLink?.url);
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });
}