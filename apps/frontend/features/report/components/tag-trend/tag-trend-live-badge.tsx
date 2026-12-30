"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";

interface TagTrendLiveBadgeProps {
  refreshIntervalMs: number;
  isFetching: boolean;
  dataUpdatedAt: number;
}

export function TagTrendLiveBadge({
  refreshIntervalMs,
  isFetching,
  dataUpdatedAt,
}: TagTrendLiveBadgeProps) {
  const totalSeconds = Math.max(1, Math.round(refreshIntervalMs / 1000));
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);

  useEffect(() => {
    setSecondsLeft(totalSeconds);
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? totalSeconds : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [totalSeconds, dataUpdatedAt]);

  return (
    <Badge
      className="border-primary/30 bg-primary/10 text-[10px] text-primary gap-1 tabular-nums"
      variant="outline"
    >
      {isFetching && <Loader2 className="size-2.5 animate-spin" />}
      {isFetching ? "Refreshing..." : `Refresh in ${secondsLeft}s`}
    </Badge>
  );
}
