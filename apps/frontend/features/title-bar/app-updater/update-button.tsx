"use client";

import { useState } from "react";
import { ArrowUpCircle } from "lucide-react";
import { useAppUpdater } from "./hooks/use-app-updater";
import { UpdateDialog } from "./components/update-dialog";

export function UpdateButton() {
  const { status, progress, isUpdating, error, startUpdate } = useAppUpdater();
  const [open, setOpen] = useState(false);

  if (!status?.available || !status.latestVersion) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mr-1.5 flex h-5.5 items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 text-[10px] font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
        title={`Update available: v${status.latestVersion}`}
      >
        <ArrowUpCircle className="size-3 shrink-0" />
        <span>Update v{status.latestVersion}</span>
      </button>

      <UpdateDialog
        open={open}
        onOpenChange={setOpen}
        status={status}
        progress={progress}
        isUpdating={isUpdating}
        error={error}
        onConfirmUpdate={() => void startUpdate()}
      />
    </>
  );
}
