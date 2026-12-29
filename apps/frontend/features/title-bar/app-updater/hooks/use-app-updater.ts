"use client";

import { useCallback, useEffect, useState } from "react";
import { UpdateProgress, UpdateStatus } from "@/common/types/electron";

export function useAppUpdater() {
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [progress, setProgress] = useState<UpdateProgress | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const updater = window.appUpdater;
    if (!updater) return;

    updater
      .getStatus()
      .then((initial) => setStatus(initial))
      .catch(() => setStatus(null));

    const unsubscribeStatus = updater.onUpdateStatus((next) => {
      setStatus(next);
    });

    const unsubscribeProgress = updater.onProgress((next) => {
      setProgress(next);
      if (next.status === "error") {
        setError(next.message ?? "Failed to download update.");
        setIsUpdating(false);
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeProgress();
    };
  }, []);

  const startUpdate = useCallback(async () => {
    const updater = window.appUpdater;
    if (!updater || isUpdating) return;

    setError(null);
    setIsUpdating(true);
    try {
      await updater.downloadAndInstall();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to install update.");
      setIsUpdating(false);
    }
  }, [isUpdating]);

  return {
    status,
    progress,
    isUpdating,
    error,
    startUpdate,
  };
}
