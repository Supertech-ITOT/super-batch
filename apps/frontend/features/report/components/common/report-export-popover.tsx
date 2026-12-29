"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2, Printer } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/common/components/ui/popover";
import { Button } from "@/common/components/ui/button";
import { Separator } from "@/common/components/ui/separator";
import { cn } from "@/common/lib/utils";

type Props = {
  label?: string;
  className?: string;
  canExportPdf?: boolean;
  downloadingPdf?: boolean;
  printingPdf?: boolean;
  busy?: boolean;
  onDownloadPdf: () => void | Promise<void>;
  onExportCsv: () => void | Promise<void>;
  onPrint: () => void | Promise<void>;
  extraContent?: ReactNode;
};

export default function ReportExportPopover({
  label = "Export",
  className,
  canExportPdf = true,
  downloadingPdf = false,
  printingPdf = false,
  busy = false,
  onDownloadPdf,
  onExportCsv,
  onPrint,
  extraContent,
}: Props) {
  const [open, setOpen] = useState(false);
  const isLoading = busy || downloadingPdf || printingPdf;

  const run = async (action: () => void | Promise<void>) => {
    setOpen(false);
    await action();
  };

  return (
    <Popover open={open} onOpenChange={(next) => !isLoading && setOpen(next)}>
      <PopoverTrigger asChild>
        <Button size="sm" disabled={isLoading} className={cn("h-9 gap-1.5 text-white", className)}>
          {isLoading ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
          <span>{label}</span>
          <ChevronDown className="size-3.5 opacity-80" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-1.5 rounded-xl">
        {extraContent && (
          <>
            <div className="px-2 py-1.5">{extraContent}</div>
            <Separator className="my-1" />
          </>
        )}

        <button
          type="button"
          disabled={!canExportPdf || isLoading}
          onClick={() => void run(onDownloadPdf)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileText className="size-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <div className="text-left">
            <div className="font-medium leading-none">Export PDF</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Download formatted report</div>
          </div>
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => void run(onExportCsv)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FileSpreadsheet className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="text-left">
            <div className="font-medium leading-none">Export CSV</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Download full spreadsheet</div>
          </div>
        </button>

        <button
          type="button"
          disabled={!canExportPdf || isLoading}
          onClick={() => void run(onPrint)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Printer className="size-4 text-primary shrink-0" />
          <div className="text-left">
            <div className="font-medium leading-none">Print</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">Open PDF print preview</div>
          </div>
        </button>
      </PopoverContent>
    </Popover>
  );
}
