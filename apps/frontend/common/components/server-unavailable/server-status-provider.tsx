"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import ServerUnavailable from "./server-unavailable";
import { useServerStatus } from "./use-server-status";

export default function ServerStatusProvider({ children }: { children: ReactNode }) {
  const status = useServerStatus();

  return (
    <>
      {children}
      <AnimatePresence>
        {status.overlayVisible && (
          <motion.div
            key="server-unavailable-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0 z-50"
          >
            <ServerUnavailable
              status={status.connectionState}
              endpoint={status.displayOrigin}
              attempt={status.attempt}
              retryIn={status.retryIn}
              isRetrying={status.isRetrying}
              lastCheckedLabel={status.lastCheckedLabel}
              onRetry={status.retry}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
