"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { ConsumptionReportResponse } from "../../types/consumption-report.types";
import { formatDayWindowLabel, formatReportDateTime } from "../common/report-format.utils";
import ReportExportPopover from "../common/report-export-popover";

type Props = {
  report: ConsumptionReportResponse;
  canExportPdf: boolean;
  downloadingPdf: boolean;
  printingPdf: boolean;
  showLogs?: boolean;
  onConfigure: () => void;
  onDownloadPdf: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
  onQuickRange: (days: number) => void;
};

export default function ConsumptionHeader(p: Props) {
  const { report } = p;
  return (
    <div className="lg:sticky lg:top-0 lg:z-20 shrink-0 space-y-3 bg-background">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border bg-card p-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold truncate">Consumption Report</h1>
              <Badge variant="outline" className="text-[11px]">
                DAILY
              </Badge>
              <Badge variant="outline" className="text-[11px]">
                {formatDayWindowLabel(report.dayStartHour)}
              </Badge>
              <Badge variant="secondary" className="text-[11px]">
                {report.calculationMode}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {formatReportDateTime(report.startDate)} to {formatReportDateTime(report.endDate)} ({report.totalDays} days) •{" "}
              {report.tags.length} tag{report.tags.length === 1 ? "" : "s"}
              {p.showLogs !== false ? ` • ${report.summary.totalDataPoints.toLocaleString()} readings` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={p.onConfigure} className="h-9 gap-1.5">
            <SlidersHorizontal className="size-3.5" /> Configure
          </Button>
          <ReportExportPopover
            canExportPdf={p.canExportPdf}
            downloadingPdf={p.downloadingPdf}
            printingPdf={p.printingPdf}
            onDownloadPdf={p.onDownloadPdf}
            onExportCsv={p.onExportCsv}
            onPrint={p.onPrint}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <span className="text-xs font-medium text-muted-foreground mr-1">Quick View:</span>
        {[7, 14, 30].map((days) => (
          <Button
            key={days}
            variant={report.totalDays === days ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => p.onQuickRange(days)}
          >
            {days} Days
          </Button>
        ))}
      </div>
    </div>
  );
}
