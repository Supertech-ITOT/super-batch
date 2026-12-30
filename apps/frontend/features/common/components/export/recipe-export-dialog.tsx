"use client";

import { Download, FileSpreadsheet, FileText, Loader2, Printer } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/common/components/ui/dialog";

type ExportAction = "pdf" | "csv" | "print";

interface RecipeExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  busyAction: ExportAction | null;
  onExport: (action: ExportAction) => void | Promise<void>;
}

export function RecipeExportDialog({ open, onOpenChange, title, subtitle, busyAction, onExport }: RecipeExportDialogProps) {
  const isBusy = busyAction !== null;

  const options: {
    action: ExportAction;
    label: string;
    description: string;
    icon: typeof FileText;
    iconClassName: string;
  }[] = [
    {
      action: "pdf",
      label: "Export PDF",
      description: "Download formatted PDF with all steps",
      icon: FileText,
      iconClassName: "text-rose-600 dark:text-rose-400",
    },
    {
      action: "csv",
      label: "Export CSV",
      description: "Download spreadsheet with summary & steps",
      icon: FileSpreadsheet,
      iconClassName: "text-primary",
    },
    {
      action: "print",
      label: "Print",
      description: "Open PDF print preview",
      icon: Printer,
      iconClassName: "text-primary",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && onOpenChange(next)}>
      <DialogContent showCloseButton={!isBusy} className="sm:max-w-sm rounded-2xl p-4">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Download className="size-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="truncate text-sm font-semibold">{title}</DialogTitle>
              <DialogDescription className="truncate text-xs">{subtitle ?? "Choose an export format"}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-2 space-y-1.5">
          {options.map(({ action, label, description, icon: Icon, iconClassName }) => {
            const isLoading = busyAction === action;
            return (
              <button
                key={action}
                type="button"
                disabled={isBusy}
                onClick={() => void onExport(action)}
                className="flex w-full items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-left transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
                ) : (
                  <Icon className={`size-4 shrink-0 ${iconClassName}`} />
                )}
                <div className="min-w-0">
                  <div className="text-sm font-medium leading-none">{label}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground">{description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
