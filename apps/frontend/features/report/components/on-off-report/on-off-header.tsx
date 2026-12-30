"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Switch } from "@/common/components/ui/switch";
import { OnOffReportResponse } from "../../types/on-off-report.types";
import { formatDayWindowLabel } from "../common/report-format.utils";
import { formatDateTime } from "./export/on-off-format.utils";
import ReportExportPopover from "../common/report-export-popover";

type Props = {
  report: OnOffReportResponse;
  canExportPdf: boolean;
  downloadingPdf: boolean;
  printingPdf: boolean;
  showSessionsEnabled?: boolean;
  includeSessionsInPdf: boolean;
  onToggleSessionsInPdf: (v: boolean) => void;
  onConfigure: () => void;
  onDownloadPdf: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
  onQuickRange: (days: number) => void;
};

export default function OnOffHeader(p: Props) {
  const { report } = p;
  return (
    <div className="lg:sticky lg:top-0 lg:z-20 shrink-0 space-y-3 bg-background">
      <div className="rounded-2xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold tracking-tight">ON-OFF Runtime Report</h1>
              <Badge variant="outline" className="text-[11px]">
                DAILY
              </Badge>
              <Badge variant="outline" className="text-[11px]">
                {formatDayWindowLabel(report.dayStartHour)}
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
          <ReportExportPopover
            canExportPdf={p.canExportPdf}
            downloadingPdf={p.downloadingPdf}
            printingPdf={p.printingPdf}
            onDownloadPdf={p.onDownloadPdf}
            onExportCsv={p.onExportCsv}
            onPrint={p.onPrint}
            extraContent={
              p.showSessionsEnabled !== false ? (
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pdf-sessions-toggle" className="text-xs font-medium cursor-pointer select-none">
                    Include Sessions (PDF)
                  </label>
                  <Switch id="pdf-sessions-toggle" checked={p.includeSessionsInPdf} onCheckedChange={p.onToggleSessionsInPdf} />
                </div>
              ) : undefined
            }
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
