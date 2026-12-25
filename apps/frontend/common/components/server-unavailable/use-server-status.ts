"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  formatTimeLabel,
  HEALTH_TIMEOUT_MS,
  resolveHealthEndpoint,
  RESTORED_DELAY_MS,
  RETRY_INTERVAL_SECONDS,
  SERVER_UNAVAILABLE_EVENT,
  type ServerConnectionState,
} from "./server-status.utils";

async function pingUrl(url: string, signal: AbortSignal): Promise<boolean> {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal,
  });
  return response.ok;
}

export function useServerStatus() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [overlayVisible, setOverlayVisible] = useState(false);
  const [connectionState, setConnectionState] = useState<ServerConnectionState>("checking");
  const [isRetrying, setIsRetrying] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [retryIn, setRetryIn] = useState(RETRY_INTERVAL_SECONDS);
  const [lastCheckedLabel, setLastCheckedLabel] = useState<string | undefined>(undefined);
  const [displayOrigin, setDisplayOrigin] = useState("");

  const checkingRef = useRef(false);
  const overlayVisibleRef = useRef(false);
  const restoreTimerRef = useRef<number | null>(null);

  const showOffline = useCallback(() => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    overlayVisibleRef.current = true;
    setOverlayVisible(true);
    setConnectionState("offline");
    setRetryIn(RETRY_INTERVAL_SECONDS);
  }, []);

  const checkHealth = useCallback(
    async (fromRetry = false) => {
      const { gatewayHealthUrl, backendHealthUrl, displayOrigin: origin } = resolveHealthEndpoint();
      if (origin) {
        setDisplayOrigin(origin);
      }
      if (!gatewayHealthUrl || !backendHealthUrl || checkingRef.current) {
        return;
      }

      checkingRef.current = true;
      setIsRetrying(true);
      if (fromRetry) {
        setAttempt((prev) => prev + 1);
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

      try {
        // Require both Gateway and Main Backend to be ready before dismissing the screen
        const [gatewayOk, backendOk] = await Promise.all([
          pingUrl(gatewayHealthUrl, controller.signal),
          pingUrl(backendHealthUrl, controller.signal),
        ]);

        setLastCheckedLabel(formatTimeLabel());

        if (gatewayOk && backendOk) {
          if (overlayVisibleRef.current) {
            setConnectionState("restored");
            restoreTimerRef.current = window.setTimeout(() => {
              overlayVisibleRef.current = false;
              setOverlayVisible(false);
              setConnectionState("checking");
              setAttempt(0);
              setRetryIn(RETRY_INTERVAL_SECONDS);
              restoreTimerRef.current = null;
              // Refresh active API queries and route outside any React state updater
              void queryClient.invalidateQueries();
              router.refresh();
            }, RESTORED_DELAY_MS);
          }
        } else {
          showOffline();
        }
      } catch {
        setLastCheckedLabel(formatTimeLabel());
        showOffline();
      } finally {
        window.clearTimeout(timeoutId);
        setIsRetrying(false);
        checkingRef.current = false;
      }
    },
    [queryClient, router, showOffline],
  );

  useEffect(() => {
    void checkHealth(false);
    return () => {
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
      }
    };
  }, [checkHealth]);

  useEffect(() => {
    const handleServerUnavailable = () => {
      const { displayOrigin: origin } = resolveHealthEndpoint();
      if (origin) {
        setDisplayOrigin(origin);
      }
      showOffline();
    };

    window.addEventListener(SERVER_UNAVAILABLE_EVENT, handleServerUnavailable);
    return () => window.removeEventListener(SERVER_UNAVAILABLE_EVENT, handleServerUnavailable);
  }, [showOffline]);

  useEffect(() => {
    if (!overlayVisible || connectionState !== "offline" || isRetrying) {
      return;
    }

    if (retryIn <= 0) {
      setRetryIn(RETRY_INTERVAL_SECONDS);
      void checkHealth(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setRetryIn((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [overlayVisible, connectionState, isRetrying, retryIn, checkHealth]);

  return {
    overlayVisible,
    connectionState,
    displayOrigin,
    attempt,
    retryIn,
    isRetrying,
    lastCheckedLabel,
    retry: () => void checkHealth(true),
  };
}
