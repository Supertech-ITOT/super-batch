"use client";

import { ArrowLeft, Download, FileSpreadsheet, Loader2, Printer, SlidersHorizontal } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Switch } from "@/common/components/ui/switch";
import { cn } from "@/common/lib/utils";
import { ConsumptionGranularity } from "../../types/consumption-report.types";
import { OnOffReportResponse } from "../../types/on-off-report.types";
import { formatDateTime } from "./on-off-format.utils";

type Props = {
  report: OnOffReportResponse;
  canExportPdf: boolean;
  printingPdf: boolean;
  downloadingPdf: boolean;
  includeSessionsInPdf: boolean;
  onToggleSessionsInPdf: (v: boolean) => void;
  onBack: () => void;
  onConfigure: () => void;
  onCsv: () => void;
  onPrint: () => void;
  onDownload: () => void;
  onQuickRange: (days: number, g: ConsumptionGranularity) => void;
  onGranularity: (g: ConsumptionGranularity) => void;
};

export default function OnOffHeader(p: Props) {
  const { report } = p;
  return (
    <div className="sticky top-0 z-20 shrink-0 space-y-3 bg-background">
      <div className="rounded-2xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={p.onBack} className="shrink-0">
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold tracking-tight">ON-OFF Runtime Report</h1>
              <Badge variant="secondary" className="text-[10px]">
                {report.granularity}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(report.startDate)} to {formatDateTime(report.endDate)} ({report.totalDays} day(s)) • {report.tags.length} tag(s)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={p.onConfigure} className="h-9 gap-1.5">
            <SlidersHorizontal className="size-3.5" /> Configure
          </Button>
          <Button variant="outline" size="sm" onClick={p.onCsv} className="h-9 gap-1.5">
            <FileSpreadsheet className="size-3.5" /> CSV
          </Button>
          <div className="flex items-center gap-2 h-9 rounded-md border bg-background px-2.5">
            <Switch id="pdf-sessions-toggle" checked={p.includeSessionsInPdf} onCheckedChange={p.onToggleSessionsInPdf} />
            <label htmlFor="pdf-sessions-toggle" className="text-xs font-medium cursor-pointer select-none whitespace-nowrap">
              Include Sessions
            </label>
          </div>
          <Button variant="outline" size="sm" disabled={!p.canExportPdf || p.printingPdf} onClick={p.onPrint} className="h-9 gap-1.5">
            {p.printingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Printer className="size-3.5" />} Print PDF
          </Button>
          <Button size="sm" disabled={!p.canExportPdf || p.downloadingPdf} onClick={p.onDownload} className="h-9 gap-1.5 text-white">
            {p.downloadingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />} Export PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground mr-1">Quick View:</span>
          <Button
            variant={report.totalDays === 7 && report.granularity === ConsumptionGranularity.DAILY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => p.onQuickRange(7, ConsumptionGranularity.DAILY)}
          >
            7 Days (Daily)
          </Button>
          <Button
            variant={report.totalDays === 30 && report.granularity === ConsumptionGranularity.WEEKLY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => p.onQuickRange(30, ConsumptionGranularity.WEEKLY)}
          >
            30 Days (7-7 Weekly)
          </Button>
          <Button
            variant={report.totalDays === 30 && report.granularity === ConsumptionGranularity.DAILY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => p.onQuickRange(30, ConsumptionGranularity.DAILY)}
          >
            30 Days (Daily)
          </Button>
        </div>

        <div className="flex items-center gap-1.5">
          {([ConsumptionGranularity.DAILY, ConsumptionGranularity.WEEKLY, ConsumptionGranularity.MONTHLY] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => p.onGranularity(g)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                report.granularity === g ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {g === "WEEKLY" ? "7-7 Weekly" : g.charAt(0) + g.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
