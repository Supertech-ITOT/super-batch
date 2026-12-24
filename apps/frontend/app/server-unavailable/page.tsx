"use client";

import { useState } from "react";
import ServerUnavailable from "@/common/components/server-unavailable/server-unavailable";

export default function ServerUnavailablePreviewPage() {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = () => {
    setIsRetrying(true);
    window.setTimeout(() => setIsRetrying(false), 1200);
  };

  return (
    <ServerUnavailable
      status="offline"
      endpoint={typeof window !== "undefined" ? (window.__SUPERBATCH_CONFIG__?.API_URL ?? "http://127.0.0.1:8080") : "http://127.0.0.1:8080"}
      attempt={1}
      retryIn={5}
      isRetrying={isRetrying}
      onRetry={handleRetry}
    />
  );
}
