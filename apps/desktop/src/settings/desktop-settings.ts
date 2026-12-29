import { app } from "electron";
import fs from "fs";
import path from "path";

export interface DesktopSettings {
  minimizeToTray: boolean;
  autoLaunch: boolean;
}

const DEFAULT_SETTINGS: DesktopSettings = {
  minimizeToTray: true,
  autoLaunch: true,
};

let cachedSettings: DesktopSettings | null = null;

function getSettingsPath(): string {
  return path.join(app.getPath("userData"), "desktop-settings.json");
}

function readSettingsFromDisk(): DesktopSettings {
  const filePath = getSettingsPath();
  try {
    if (!fs.existsSync(filePath)) {
      return { ...DEFAULT_SETTINGS };
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DesktopSettings>;
    return {
      minimizeToTray:
        typeof parsed.minimizeToTray === "boolean"
          ? parsed.minimizeToTray
          : DEFAULT_SETTINGS.minimizeToTray,
      autoLaunch:
        typeof parsed.autoLaunch === "boolean"
          ? parsed.autoLaunch
          : DEFAULT_SETTINGS.autoLaunch,
    };
  } catch (error) {
    console.warn("Failed to read desktop settings, using defaults:", error);
    return { ...DEFAULT_SETTINGS };
  }
}

function writeSettingsToDisk(settings: DesktopSettings): void {
  const filePath = getSettingsPath();
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to save desktop settings:", error);
  }
}

export function getDesktopSettings(): DesktopSettings {
  if (!cachedSettings) {
    cachedSettings = readSettingsFromDisk();
    if (!fs.existsSync(getSettingsPath())) {
      writeSettingsToDisk(cachedSettings);
    }
  }
  return { ...cachedSettings };
}

export function updateDesktopSettings(
  partial: Partial<DesktopSettings>
): DesktopSettings {
  const current = getDesktopSettings();
  const updated: DesktopSettings = {
    minimizeToTray:
      typeof partial.minimizeToTray === "boolean"
        ? partial.minimizeToTray
        : current.minimizeToTray,
    autoLaunch:
      typeof partial.autoLaunch === "boolean"
        ? partial.autoLaunch
        : current.autoLaunch,
  };

  cachedSettings = updated;
  writeSettingsToDisk(updated);

  if (typeof partial.autoLaunch === "boolean") {
    applyAutoLaunch(updated.autoLaunch);
  }

  return { ...updated };
}

export function applyAutoLaunch(enabled: boolean): void {
  if (!app.isPackaged) {
    return;
  }
  try {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      path: process.execPath,
    });
  } catch (error) {
    console.error("Failed to update auto-launch setting:", error);
  }
}
