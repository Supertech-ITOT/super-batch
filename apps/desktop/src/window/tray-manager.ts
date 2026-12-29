import { Menu, Tray, app, nativeImage } from "electron";
import { iconPath } from "../config";
import { showMainWindow } from "./window-manager";

let tray: Tray | null = null;
let isQuitting = false;

export function setQuitting(value: boolean): void {
  isQuitting = value;
}

export function isAppQuitting(): boolean {
  return isQuitting;
}

export function createTray(): void {
  if (tray) return;

  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon);
  tray.setToolTip("SuperBatch");

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Open SuperBatch",
      click: () => showMainWindow(),
    },
    { type: "separator" },
    {
      label: "Quit SuperBatch",
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  tray.on("click", () => {
    showMainWindow();
  });

  tray.on("double-click", () => {
    showMainWindow();
  });
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
