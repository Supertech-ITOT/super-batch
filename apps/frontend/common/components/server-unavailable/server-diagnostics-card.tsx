"use client";

import { motion } from "motion/react";
import { Wifi } from "lucide-react";

interface ServerDiagnosticsCardProps {
  endpoint: string;
  isRestored: boolean;
  isRetrying: boolean;
  retryIn: number;
}

export default function ServerDiagnosticsCard({ endpoint, isRestored, isRetrying, retryIn }: ServerDiagnosticsCardProps) {
  return (
    <div className="mt-7 w-full overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm backdrop-blur-md">
      <div className="relative h-0.5 w-full overflow-hidden bg-border/60">
        {isRestored ? (
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full bg-primary"
          />
        ) : (
          <motion.div
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: isRetrying ? 1 : 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-1/2 rounded-full bg-linear-to-r from-transparent via-primary to-transparent"
          />
        )}
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-border/60 text-left text-xs">
        <div className="col-span-2 flex items-center justify-between gap-3 px-4 py-3">
          <span className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
            <Wifi className="size-3.5" />
            Service
          </span>
          <span className="truncate font-mono text-[11px] font-medium text-foreground">{endpoint || "Configuring..."}</span>
        </div>

        <div className="px-4 py-2.5">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Status</p>
          <p className={`mt-0.5 font-medium ${isRestored ? "text-primary" : "text-foreground"}`}>
            {isRestored ? "Ready" : isRetrying ? "Connecting..." : "Starting up"}
          </p>
        </div>

        <div className="px-4 py-2.5">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Check</p>
          <p className="mt-0.5 font-medium tabular-nums text-foreground">
            {isRestored ? "Connected" : isRetrying ? "Now" : `In ${retryIn}s`}
          </p>
        </div>
      </div>
    </div>
  );
}
