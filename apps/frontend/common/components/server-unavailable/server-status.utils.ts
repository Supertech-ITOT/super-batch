export type ServerConnectionState = "checking" | "offline" | "restored";

export const RETRY_INTERVAL_SECONDS = 5;
export const HEALTH_TIMEOUT_MS = 4000;
export const RESTORED_DELAY_MS = 850;
export const SERVER_UNAVAILABLE_EVENT = "superbatch:server-unavailable";

export function resolveHealthEndpoint(): {
  gatewayHealthUrl: string;
  backendHealthUrl: string;
  displayOrigin: string;
} {
  if (typeof window === "undefined") {
    return { gatewayHealthUrl: "", backendHealthUrl: "", displayOrigin: "" };
  }

  const apiUrl = window.__SUPERBATCH_CONFIG__?.API_URL;
  if (!apiUrl) {
    return { gatewayHealthUrl: "", backendHealthUrl: "", displayOrigin: "" };
  }

  try {
    const parsed = new URL(apiUrl, window.location.origin);
    const trimmedApiUrl = apiUrl.replace(/\/+$/, "");
    return {
      gatewayHealthUrl: `${parsed.origin}/actuator/health`,
      backendHealthUrl: `${trimmedApiUrl}/setup`,
      displayOrigin: parsed.origin,
    };
  } catch {
    return { gatewayHealthUrl: "", backendHealthUrl: "", displayOrigin: apiUrl };
  }
}

export function formatTimeLabel(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
