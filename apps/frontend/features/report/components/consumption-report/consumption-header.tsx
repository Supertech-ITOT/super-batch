"use client";

import { ArrowLeft, Download, FileSpreadsheet, Loader2, Printer, SlidersHorizontal } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { cn } from "@/common/lib/utils";
import { ConsumptionGranularity, ConsumptionReportResponse } from "../../types/consumption-report.types";

type Props = {
  report: ConsumptionReportResponse;
  canExportPdf: boolean;
  printingPdf: boolean;
  downloadingPdf: boolean;
  onBack: () => void;
  onConfigure: () => void;
  onCsv: () => void;
  onPrint: () => void;
  onDownload: () => void;
  onQuickRange: (days: number, g: ConsumptionGranularity) => void;
  onGranularity: (g: ConsumptionGranularity) => void;
};

export default function ConsumptionHeader(p: Props) {
  const { report } = p;
  const formatDateTimeLabel = (value: string) => {
    try {
      return format(parseISO(value.includes("T") ? value : `${value}T00:00:00`), "dd MMM yyyy, hh:mm a");
    } catch {
      return value;
    }
  };
  return (
    <div className="sticky top-0 z-20 shrink-0 space-y-3 bg-background">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <Button variant="outline" size="icon" onClick={p.onBack} className="size-9 shrink-0">
            <ArrowLeft className="size-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold truncate">Consumption Report</h1>
              <Badge variant="outline" className="text-[11px]">
                {report.granularity === "WEEKLY" ? "7-Day (Weekly)" : report.granularity}
              </Badge>
              <Badge variant="outline" className="text-[11px]">
                {`${String(report.dayStartHour ?? 7).padStart(2, "0")}:00–${String(report.dayStartHour ?? 7).padStart(2, "0")}:00`}
              </Badge>
              <Badge variant="secondary" className="text-[11px]">{report.calculationMode}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {formatDateTimeLabel(report.startDate)} to {formatDateTimeLabel(report.endDate)} ({report.totalDays} days) • {report.tags.length} tag
              {report.tags.length === 1 ? "" : "s"} • {report.summary.totalDataPoints.toLocaleString()} readings
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={p.onConfigure} className="h-9 gap-1.5">
            <SlidersHorizontal className="size-3.5" /> Configure
          </Button>
          <Button variant="outline" size="sm" onClick={p.onCsv} className="h-9 gap-1.5">
            <FileSpreadsheet className="size-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" disabled={!p.canExportPdf || p.printingPdf} onClick={p.onPrint} className="h-9 gap-1.5">
            {p.printingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Printer className="size-3.5" />} Print PDF
          </Button>
          <Button size="sm" disabled={!p.canExportPdf || p.downloadingPdf} onClick={p.onDownload} className="h-9 gap-1.5">
            {p.downloadingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />} Export PDF
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground mr-1">Quick View:</span>
          <Button variant={report.totalDays === 7 && report.granularity === "DAILY" ? "default" : "outline"} size="sm" className="h-7 text-xs" onClick={() => p.onQuickRange(7, ConsumptionGranularity.DAILY)}>
            7 Days (Daily)
          </Button>
          <Button variant={report.totalDays === 30 && report.granularity === "WEEKLY" ? "default" : "outline"} size="sm" className="h-7 text-xs" onClick={() => p.onQuickRange(30, ConsumptionGranularity.WEEKLY)}>
            30 Days (7-7 Weekly)
          </Button>
          <Button variant={report.totalDays === 30 && report.granularity === "DAILY" ? "default" : "outline"} size="sm" className="h-7 text-xs" onClick={() => p.onQuickRange(30, ConsumptionGranularity.DAILY)}>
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
                report.granularity === g ? "border-primary bg-primary/10 text-primary" : "bg-card text-muted-foreground hover:bg-muted"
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
