
import { BrowserWindow, session, shell } from "electron";
import { randomUUID } from "crypto";

export type DownloadRecord = {
    id: string;
    filename: string;
    receivedBytes: number;
    totalBytes: number;
    progress: number;
    status: "progressing" | "completed" | "cancelled" | "interrupted";
};

const activeDownloads = new Map<string, Electron.DownloadItem>();
const completedDownloads = new Map<string, string>();

export function registerDownloadEvents(): void {
    session.defaultSession.on("will-download", (_event, item) => {
        const id = randomUUID();

        activeDownloads.set(id, item);

        const sendUpdate = (status: DownloadRecord["status"]): void => {
            const receivedBytes = item.getReceivedBytes();
            const totalBytes = item.getTotalBytes();

            const record: DownloadRecord = {
                id,
                filename: item.getFilename(),
                receivedBytes,
                totalBytes,
                progress: totalBytes
                    ? Math.round((receivedBytes / totalBytes) * 100)
                    : 0,
                status,
            };

            BrowserWindow.getAllWindows().forEach((win) => {
                if (!win.isDestroyed()) {
                    win.webContents.send("download:update", record);
                }
            });
        };

        sendUpdate("progressing");

        item.on("updated", (_event, state) => {
            sendUpdate(
                state === "interrupted"
                    ? "interrupted"
                    : "progressing"
            );
        });

        item.once("done", (_event, state) => {
            sendUpdate(state);

            if (state === "completed") {
                completedDownloads.set(id, item.getSavePath());
            }

            activeDownloads.delete(id);
        });
    });
}

export function cancelDownload(id: string): void {
    activeDownloads.get(id)?.cancel();
}

export async function openDownloadedFile(id: string): Promise<string> {
    const filePath = completedDownloads.get(id);

    if (!filePath) {
        return "File not found";
    }

    return shell.openPath(filePath);
}

export function showDownloadFolder(id: string): void {
    const filePath = completedDownloads.get(id);

    if (filePath) {
        shell.showItemInFolder(filePath);
    }
}
