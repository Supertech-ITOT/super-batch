import { app, net, shell } from "electron";
import { execFile } from "child_process";
import fs from "fs";
import https from "https";
import path from "path";
import { getMainWindow } from "../window/window-manager";
import { setQuitting } from "../window/tray-manager";

const DEFAULT_REPO = "Supertech-ITOT/super-batch";
const UNINSTALL_REG_KEY =
  "HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\{05eeaebd-8d19-4b3c-ba43-f7bc3f3f7d24}_is1";
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours
const INITIAL_DELAY_MS = 10 * 1000; // 10 seconds
const REQUEST_TIMEOUT_MS = 10 * 1000;

export interface UpdateStatus {
  available: boolean;
  currentVersion: string;
  latestVersion: string | null;
  releaseNotes: string | null;
  assetName: string | null;
  assetSize: number | null;
  publishedAt: string | null;
  downloadUrl: string | null;
}

export interface UpdateProgress {
  status: "downloading" | "verifying" | "launching" | "error";
  percent: number;
  receivedBytes: number;
  totalBytes: number;
  message?: string;
}

interface GithubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GithubRelease {
  tag_name?: string;
  body?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GithubAsset[];
}

let cachedStatus: UpdateStatus = {
  available: false,
  currentVersion: "0.0.0",
  latestVersion: null,
  releaseNotes: null,
  assetName: null,
  assetSize: null,
  publishedAt: null,
  downloadUrl: null,
};

let checkTimer: NodeJS.Timeout | null = null;
let isDownloading = false;

function normalizeVersion(version: string): string {
  return version.trim().replace(/^v/i, "");
}

function isNewerVersion(latest: string, current: string): boolean {
  const latestParts = normalizeVersion(latest).split(".").map((n) => parseInt(n, 10) || 0);
  const currentParts = normalizeVersion(current).split(".").map((n) => parseInt(n, 10) || 0);
  const length = Math.max(latestParts.length, currentParts.length);

  for (let i = 0; i < length; i++) {
    const a = latestParts[i] ?? 0;
    const b = currentParts[i] ?? 0;
    if (a > b) return true;
    if (a < b) return false;
  }
  return false;
}

function readInstalledVersion(): Promise<string> {
  if (process.platform !== "win32") {
    return Promise.resolve(normalizeVersion(app.getVersion()));
  }

  return new Promise((resolve) => {
    execFile(
      "reg",
      ["query", UNINSTALL_REG_KEY, "/v", "DisplayVersion"],
      { timeout: 3000 },
      (error, stdout) => {
        if (!error && stdout) {
          const match = stdout.match(/DisplayVersion\s+REG_SZ\s+([^\r\n]+)/i);
          if (match?.[1]) {
            resolve(normalizeVersion(match[1]));
            return;
          }
        }
        resolve(normalizeVersion(app.getVersion()));
      }
    );
  });
}

function sendToRenderer(channel: string, payload: unknown): void {
  const win = getMainWindow();
  if (win && !win.isDestroyed()) {
    win.webContents.send(channel, payload);
  }
}

function setStatus(next: UpdateStatus): UpdateStatus {
  cachedStatus = next;
  sendToRenderer("updater:status", cachedStatus);
  return cachedStatus;
}

function fetchLatestReleaseJson(repo: string): Promise<GithubRelease> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: "api.github.com",
        path: `/repos/${repo}/releases/latest`,
        method: "GET",
        headers: {
          "User-Agent": "SuperBatch-Desktop-Updater",
          Accept: "application/vnd.github+json",
        },
        timeout: REQUEST_TIMEOUT_MS,
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`GitHub API returned status ${res.statusCode}`));
          return;
        }

        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          try {
            resolve(JSON.parse(body) as GithubRelease);
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Update check timed out"));
    });
    req.on("error", reject);
    req.end();
  });
}

export function getUpdateStatus(): UpdateStatus {
  return { ...cachedStatus };
}

export async function checkForUpdates(): Promise<UpdateStatus> {
  const currentVersion = await readInstalledVersion();

  if (!net.isOnline()) {
    return setStatus({
      available: false,
      currentVersion,
      latestVersion: null,
      releaseNotes: null,
      assetName: null,
      assetSize: null,
      publishedAt: null,
      downloadUrl: null,
    });
  }

  const repo = process.env.SUPERBATCH_UPDATE_REPO?.trim() || DEFAULT_REPO;

  try {
    const release = await fetchLatestReleaseJson(repo);
    if (!release.tag_name || release.draft || release.prerelease) {
      return setStatus({
        available: false,
        currentVersion,
        latestVersion: null,
        releaseNotes: null,
        assetName: null,
        assetSize: null,
        publishedAt: null,
        downloadUrl: null,
      });
    }

    const latestVersion = normalizeVersion(release.tag_name);
    const installerAsset = release.assets?.find(
      (asset) =>
        asset.name.toLowerCase().endsWith(".exe") &&
        asset.name.toLowerCase().includes("superbatch")
    ) ?? release.assets?.find((asset) => asset.name.toLowerCase().endsWith(".exe"));

    const available = Boolean(
      installerAsset && isNewerVersion(latestVersion, currentVersion)
    );

    return setStatus({
      available,
      currentVersion,
      latestVersion,
      releaseNotes: release.body?.trim() || null,
      assetName: installerAsset?.name ?? null,
      assetSize: installerAsset?.size ?? null,
      publishedAt: release.published_at ?? null,
      downloadUrl: installerAsset?.browser_download_url ?? null,
    });
  } catch {
    // Offline, blocked network, rate-limited, or no releases published yet: hide button silently.
    return setStatus({
      available: false,
      currentVersion,
      latestVersion: null,
      releaseNotes: null,
      assetName: null,
      assetSize: null,
      publishedAt: null,
      downloadUrl: null,
    });
  }
}

function downloadFileWithRedirects(
  url: string,
  destination: string,
  expectedSize: number,
  redirectsLeft = 5
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (redirectsLeft <= 0) {
      reject(new Error("Too many redirects while downloading update."));
      return;
    }

    const req = https.get(
      url,
      {
        headers: {
          "User-Agent": "SuperBatch-Desktop-Updater",
          Accept: "application/octet-stream",
        },
        timeout: 60 * 1000,
      },
      (res) => {
        const statusCode = res.statusCode ?? 0;
        if (
          [301, 302, 303, 307, 308].includes(statusCode) &&
          res.headers.location
        ) {
          res.resume();
          resolve(
            downloadFileWithRedirects(
              res.headers.location,
              destination,
              expectedSize,
              redirectsLeft - 1
            )
          );
          return;
        }

        if (statusCode !== 200) {
          res.resume();
          reject(new Error(`Download failed with status ${statusCode}`));
          return;
        }

        const headerLength = Number(res.headers["content-length"] ?? 0);
        const totalBytes = headerLength > 0 ? headerLength : expectedSize;
        let receivedBytes = 0;
        let lastPercent = -1;

        const fileStream = fs.createWriteStream(destination);
        res.on("data", (chunk: Buffer) => {
          receivedBytes += chunk.length;
          const percent =
            totalBytes > 0
              ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100))
              : 0;
          if (percent !== lastPercent) {
            lastPercent = percent;
            sendToRenderer("updater:progress", {
              status: "downloading",
              percent,
              receivedBytes,
              totalBytes,
            } satisfies UpdateProgress);
          }
        });

        res.pipe(fileStream);

        fileStream.on("finish", () => {
          fileStream.close((err) => {
            if (err) reject(err);
            else resolve();
          });
        });

        fileStream.on("error", (err) => {
          fs.unlink(destination, () => reject(err));
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Download timed out."));
    });
    req.on("error", reject);
  });
}

export async function downloadAndInstallUpdate(): Promise<void> {
  if (isDownloading) return;
  if (!cachedStatus.available || !cachedStatus.downloadUrl || !cachedStatus.assetName) {
    throw new Error("No update is currently available.");
  }

  isDownloading = true;
  const safeName = path.basename(cachedStatus.assetName);
  const destination = path.join(app.getPath("temp"), safeName);

  try {
    sendToRenderer("updater:progress", {
      status: "downloading",
      percent: 0,
      receivedBytes: 0,
      totalBytes: cachedStatus.assetSize ?? 0,
    } satisfies UpdateProgress);

    await downloadFileWithRedirects(
      cachedStatus.downloadUrl,
      destination,
      cachedStatus.assetSize ?? 0
    );

    sendToRenderer("updater:progress", {
      status: "verifying",
      percent: 100,
      receivedBytes: cachedStatus.assetSize ?? 0,
      totalBytes: cachedStatus.assetSize ?? 0,
    } satisfies UpdateProgress);

    const stat = fs.statSync(destination);
    if (stat.size <= 0) {
      fs.unlinkSync(destination);
      throw new Error("Downloaded installer file is empty.");
    }

    sendToRenderer("updater:progress", {
      status: "launching",
      percent: 100,
      receivedBytes: stat.size,
      totalBytes: stat.size,
    } satisfies UpdateProgress);

    const openError = await shell.openPath(destination);
    if (openError) {
      throw new Error(`Failed to launch installer: ${openError}`);
    }

    setTimeout(() => {
      setQuitting(true);
      app.quit();
    }, 800);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to download update.";
    sendToRenderer("updater:progress", {
      status: "error",
      percent: 0,
      receivedBytes: 0,
      totalBytes: 0,
      message,
    } satisfies UpdateProgress);
    throw err;
  } finally {
    isDownloading = false;
  }
}

export function startUpdateScheduler(): void {
  setTimeout(() => {
    void checkForUpdates();
  }, INITIAL_DELAY_MS);

  if (checkTimer) {
    clearInterval(checkTimer);
  }
  checkTimer = setInterval(() => {
    void checkForUpdates();
  }, CHECK_INTERVAL_MS);
}

export function stopUpdateScheduler(): void {
  if (checkTimer) {
    clearInterval(checkTimer);
    checkTimer = null;
  }
}
