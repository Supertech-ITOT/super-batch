"use client";

import { Minus, Square, X, RefreshCw, PanelLeft } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

import { useSidebar } from "../../common/components/navigation/sidebar-provider";
import { useIsElectron } from "../../common/hooks/use-is-electron";
import { DownloadManager } from "./download-manager/download-manager";
import { UpdateButton } from "./app-updater/update-button";
import WindowControlButton from "./window-control-button";

export default function TitleBar() {
  const { setOpen } = useSidebar();
  const isElectron = useIsElectron();

  if (!isElectron) return null;

  const noDrag: React.CSSProperties = {
    WebkitAppRegion: "no-drag",
  } as React.CSSProperties;

  const drag: React.CSSProperties = {
    WebkitAppRegion: "drag",
  } as React.CSSProperties;

  return (
    <motion.div
      initial={{ y: -32, opacity: 0, filter: "blur(4px)" }}
      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 24,
        mass: 0.8,
      }}
      className="relative z-100 h-8 w-full shrink-0"
    >
      <div className="absolute inset-0 flex h-8 w-full items-center justify-between border-b bg-card text-foreground select-none pointer-events-auto">
        <div className="flex h-full min-w-0 flex-1 items-center gap-2 px-2" style={drag}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="group relative flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-background"
            style={noDrag}
            aria-label="Toggle sidebar"
          >
            <Image
              src="/icon.png"
              alt="SuperBatch"
              width={22}
              height={22}
              draggable={false}
              className="select-none transition-opacity duration-200 group-hover:opacity-0"
            />

            <PanelLeft size={18} className="absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          </button>

          <strong className="min-w-0 truncate text-sm tracking-wider">
            SUPER <span className="text-primary">BATCH</span>
          </strong>
        </div>

        <div className="flex h-full shrink-0 items-center" style={noDrag}>
          <UpdateButton />

          <DownloadManager />

          <WindowControlButton icon={RefreshCw} onClick={() => window.electron?.refresh()} label="Refresh" />

          <WindowControlButton icon={Minus} onClick={() => window.electron?.minimize()} label="Minimize" />

          <WindowControlButton icon={Square} onClick={() => window.electron?.maximize()} label="Maximize" size={14} />

          <WindowControlButton icon={X} onClick={() => window.electron?.close()} label="Close" size={18} width="w-11" danger />
        </div>
      </div>
    </motion.div>
  );
}
