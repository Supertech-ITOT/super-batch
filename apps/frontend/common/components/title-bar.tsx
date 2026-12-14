"use client";

import { Minus, Square, X, RefreshCw, PanelLeft } from "lucide-react";

import Image from "next/image";
import { useSidebar } from "./navigation/sidebar-provider";
import { useIsElectron } from "../hooks/use-is-electron";
import { DownloadManager } from "./download-manager/download-manager";

export default function TitleBar() {
  const { setOpen } = useSidebar();
  const isElectron = useIsElectron();

  if (!isElectron) {
    return null;
  }

  const noDrag: React.CSSProperties = {
    WebkitAppRegion: "no-drag",
  } as React.CSSProperties;

  const drag: React.CSSProperties = {
    WebkitAppRegion: "drag",
  } as React.CSSProperties;

  return (
    // Layout reservation: occupies exactly 32px
    <div className="relative h-8 w-full shrink-0">
      {/* Actual title bar: removed from normal layout flow */}
      <div className="absolute inset-0 z-99999 flex h-8 w-full items-center justify-between border-b bg-card text-foreground select-none pointer-events-auto">
        {/* Left Section */}
        <div className="flex h-full min-w-0 flex-1 items-center gap-2 px-2" style={drag}>
          {/* Sidebar Toggle */}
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

          {/* Application Name */}
          <strong className="min-w-0 truncate text-sm tracking-wider">
            SUPER <span className="text-primary">BATCH</span>
          </strong>
        </div>

        {/* Right Section */}
        <div className="flex h-full shrink-0 items-center" style={noDrag}>
          {/* Download */}
          <DownloadManager />
          {/* Refresh */}
          <button
            type="button"
            onClick={() => window.electron?.refresh()}
            className="flex h-full w-10 items-center justify-center transition-colors hover:bg-background"
            aria-label="Refresh"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>

          {/* Minimize */}
          <button
            type="button"
            onClick={() => window.electron?.minimize()}
            className="flex h-full w-10 items-center justify-center transition-colors hover:bg-background"
            aria-label="Minimize"
            title="Minimize"
          >
            <Minus size={16} />
          </button>

          {/* Maximize */}
          <button
            type="button"
            onClick={() => window.electron?.maximize()}
            className="flex h-full w-10 items-center justify-center transition-colors hover:bg-background"
            aria-label="Maximize"
            title="Maximize"
          >
            <Square size={14} />
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={() => window.electron?.close()}
            className="flex h-full w-11 items-center justify-center transition-colors hover:bg-red-600 hover:text-white"
            aria-label="Close"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
