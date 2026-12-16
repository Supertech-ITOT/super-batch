
"use client";

import { useEffect, useState } from "react";
import type { DownloadRecord } from "../types";

export function useDownloads() {
    const [downloads, setDownloads] = useState<DownloadRecord[]>([]);

    useEffect(() => {
        const unsubscribe = window.downloads?.onUpdate((download) => {
            setDownloads((previous) => {
                const exists = previous.some((item) => item.id === download.id);

                if (exists) {
                    return previous.map((item) =>
                        item.id === download.id ? download : item
                    );
                }

                return [download, ...previous];
            });
        });

        return () => unsubscribe?.();
    }, []);

    const activeCount = downloads.filter(
        (download) => download.status === "progressing"
    ).length;

    const clearHistory = () => {
        setDownloads((previous) =>
            previous.filter((download) => download.status === "progressing")
        );
    };

    const openDownload = async (id: string) => {
        await window.downloads?.open(id);
    };

    const showDownloadFolder = (id: string) => {
        window.downloads?.showFolder(id);
    };

    const cancelDownload = async (id: string) => {
        await window.downloads?.cancel(id);
    };

    return {
        downloads,
        activeCount,
        clearHistory,
        openDownload,
        showDownloadFolder,
        cancelDownload,
    };
}
