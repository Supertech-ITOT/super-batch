"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2 } from "lucide-react";

interface ServerLogoLoaderProps {
  isRestored: boolean;
  isRetrying: boolean;
}

export default function ServerLogoLoader({ isRestored, isRetrying }: ServerLogoLoaderProps) {
  return (
    <div className="relative mb-10 flex size-48 items-center justify-center sm:size-52">
      {!isRestored && (
        <>
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-primary/25"
            initial={{ scale: 0.68, opacity: 0.55 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-primary/20"
            initial={{ scale: 0.68, opacity: 0.45 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut", delay: 1.4 }}
          />
        </>
      )}

      <span aria-hidden="true" className="absolute inset-2 rounded-full border border-border/80" />

      <AnimatePresence mode="wait">
        {isRestored ? (
          <motion.span
            key="restored-ring"
            aria-hidden="true"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-2 rounded-full border-2 border-primary shadow-[0_0_28px_var(--primary)]/25"
          />
        ) : (
          <motion.span
            key="loading-ring"
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: isRetrying ? 1 : 2.1, repeat: Infinity, ease: "linear" }}
            className="absolute inset-2 rounded-full border-2 border-transparent border-t-primary border-r-primary/45"
          />
        )}
      </AnimatePresence>

      {!isRestored && (
        <motion.span
          aria-hidden="true"
          animate={{ rotate: -360 }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-5 rounded-full border border-transparent border-b-primary/40 border-l-primary/15"
        />
      )}

      <motion.div
        animate={isRestored ? { scale: [1, 1.07, 1] } : { scale: [1, 1.03, 1] }}
        transition={{ duration: isRestored ? 0.55 : 2.6, repeat: isRestored ? 0 : Infinity, ease: "easeInOut" }}
        className="relative flex size-28 items-center justify-center rounded-3xl border border-border/80 bg-card shadow-[0_18px_50px_-14px_rgba(0,0,0,0.2)] dark:shadow-[0_18px_50px_-14px_rgba(0,0,0,0.8)] sm:size-32"
      >
        <Image src="/icon.png" alt="SuperBatch" width={88} height={88} priority className="size-20 object-contain select-none sm:size-22" />

        <span
          className={`absolute -bottom-1.5 -right-1.5 flex size-7 items-center justify-center rounded-full border-2 border-background shadow-sm transition-colors duration-300 ${
            isRestored ? "bg-primary text-primary-foreground" : "bg-card text-primary"
          }`}
        >
          {isRestored ? <CheckCircle2 className="size-4" /> : <Loader2 className="size-3.5 animate-spin" />}
        </span>
      </motion.div>
    </div>
  );
}
