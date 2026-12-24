"use client";

import { AnimatePresence, motion } from "motion/react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import ServerLogoLoader from "./server-logo-loader";
import ServerDiagnosticsCard from "./server-diagnostics-card";
import type { ServerConnectionState } from "./server-status.utils";

interface ServerUnavailableProps {
  status: ServerConnectionState;
  endpoint: string;
  attempt: number;
  retryIn: number;
  isRetrying: boolean;
  lastCheckedLabel?: string;
  onRetry: () => void;
}

export default function ServerUnavailable({
  status,
  endpoint,
  attempt,
  retryIn,
  isRetrying,
  lastCheckedLabel,
  onRetry,
}: ServerUnavailableProps) {
  const isRestored = status === "restored";

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-background text-foreground">
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        style={{
          backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse 65% 60% at 50% 50%, black 35%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 65% 60% at 50% 50%, black 35%, transparent 100%)",
        }}
      />

      {/* Soft ambient glow */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: isRestored ? [1, 1.15, 1.05] : [1, 1.08, 1],
          opacity: isRestored ? [0.22, 0.34, 0.25] : [0.12, 0.2, 0.12],
        }}
        transition={{ duration: isRestored ? 1.2 : 5, repeat: isRestored ? 0 : Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 size-144 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 72%)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex w-full max-w-md flex-col items-center px-6 text-center"
      >
        <ServerLogoLoader isRestored={isRestored} isRetrying={isRetrying} />

        <motion.div
          layout
          className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-wide transition-colors ${
            isRestored ? "border-primary/30 bg-primary/10 text-primary" : "border-primary/20 bg-card/85 text-muted-foreground backdrop-blur-sm"
          }`}
        >
          <span className="relative flex size-2">
            {!isRestored && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />}
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          {isRestored ? "Connected" : isRetrying ? "Checking Services" : "Connecting"}
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={isRestored ? "restored-copy" : "connecting-copy"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="space-y-2.5"
          >
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {isRestored ? "You're all set" : "Connecting to SuperBatch"}
            </h1>
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
              {isRestored
                ? "Services are ready. Opening your workspace..."
                : "Waiting for services to finish starting up. Your workspace will open automatically as soon as they're ready."}
            </p>
          </motion.div>
        </AnimatePresence>

        <ServerDiagnosticsCard endpoint={endpoint} isRestored={isRestored} isRetrying={isRetrying} retryIn={retryIn} />

        <Button
          type="button"
          onClick={onRetry}
          disabled={isRetrying || isRestored}
          className="mt-6 h-10 min-w-36 gap-2 rounded-xl px-5 text-white shadow-sm"
        >
          <RefreshCw className={`size-4 ${isRetrying ? "animate-spin" : ""}`} />
          {isRestored ? "Connected" : isRetrying ? "Checking..." : "Check Again"}
        </Button>

        <p className="mt-7 text-[11px] text-muted-foreground/80">
          SuperBatch • Waiting for services
          {attempt > 0 && !isRestored ? ` • Check ${attempt}` : ""}
          {lastCheckedLabel ? ` • Last checked ${lastCheckedLabel}` : ""}
        </p>
      </motion.div>
    </div>
  );
}
