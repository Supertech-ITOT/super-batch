"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format, subDays } from "date-fns";
import {
  ArrowLeft,
  BarChart3,
  Clock,
  Download,
  FileSpreadsheet,
  List,
  Loader2,
  Play,
  Power,
  Printer,
  SlidersHorizontal,
  Table2,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Switch } from "@/common/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import { DataTable } from "@/common/components/data-table/data-table";
import { cn } from "@/common/lib/utils";
import FeedbackState from "@/common/components/feedback-state";
import { useGetMetadata } from "../../hooks/use-report-export";
import { useOnOffReport } from "../../hooks/use-on-off-report";
import { ConsumptionGranularity } from "../../types/consumption-report.types";
import { OnOffReportRequest } from "../../types/on-off-report.types";
import ReportCatalogDialog from "../report-catalog/report-catalog-dialog";
import { exportOnOffCsv, formatDateTime, formatDuration } from "./on-off-format.utils";
import { downloadOnOffPdf, printOnOffPdf } from "./on-off-export.utils";
import { getOnOffPeriodColumns, getOnOffSessionColumns } from "./on-off-columns";
import OnOffChart from "./on-off-chart";
import OnOffTagCards from "./on-off-tag-cards";

export default function OnOffReportView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [printingPdf, setPrintingPdf] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [includeSessionsInPdf, setIncludeSessionsInPdf] = useState(true);

  const request = useMemo<OnOffReportRequest | null>(() => {
    const tagIds = (searchParams.get("tagIds") ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!tagIds.length) return null;
    const today = new Date();
    const rawGran = (searchParams.get("granularity") ?? "DAILY").toUpperCase();
    const rawStart = searchParams.get("startDate") ?? format(subDays(today, 6), "yyyy-MM-dd'T'00:00:00");
    const rawEnd = searchParams.get("endDate") ?? format(today, "yyyy-MM-dd'T'23:59:59");
    const toDateTime = (val: string, endOfDay: boolean) =>
      val.includes("T") ? (val.length === 16 ? `${val}:${endOfDay ? "59" : "00"}` : val) : `${val}T${endOfDay ? "23:59:59" : "00:00:00"}`;
    return {
      tagIds,
      startDate: toDateTime(rawStart, false),
      endDate: toDateTime(rawEnd, true),
      granularity: Object.values(ConsumptionGranularity).includes(rawGran as ConsumptionGranularity)
        ? (rawGran as ConsumptionGranularity)
        : ConsumptionGranularity.DAILY,
      includePreviousPeriod: searchParams.get("compare") !== "0",
      goodQualityOnly: searchParams.get("goodOnly") === "1",
      dayStartHour:
        searchParams.get("dayStartHour") !== null && Number.isFinite(Number(searchParams.get("dayStartHour")))
          ? Number(searchParams.get("dayStartHour"))
          : 7,
    };
  }, [searchParams]);

  const { data: report, isLoading, isError } = useOnOffReport(request);
  const { data: metadata } = useGetMetadata();
  const periodColumns = useMemo(() => (report ? getOnOffPeriodColumns(report) : []), [report]);
  const sessionColumns = useMemo(() => getOnOffSessionColumns(), []);

  const updateParam = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => params.set(k, v));
    router.replace(`/Report/OnOff?${params.toString()}`);
  };

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-10 text-center">
        <FeedbackState variant="empty" />
        <p className="text-sm text-muted-foreground">No tags configured for this ON-OFF Report yet.</p>
        <Button onClick={() => setCatalogOpen(true)} className="gap-2 text-white">
          <SlidersHorizontal className="size-4" /> Open Reports Hub
        </Button>
        <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-sm">Calculating ON-OFF runtime from TagLog...</p>
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <FeedbackState variant="error" />
        <Button variant="outline" onClick={() => setCatalogOpen(true)}>
          Reconfigure Report
        </Button>
        <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
      </div>
    );
  }

  const runPdf = async (action: "print" | "download") => {
    if (!metadata || !report) return;
    const setBusy = action === "print" ? setPrintingPdf : setDownloadingPdf;
    try {
      setBusy(true);
      await (action === "print"
        ? printOnOffPdf(report, metadata, { includeSessions: includeSessionsInPdf })
        : downloadOnOffPdf(report, metadata, { includeSessions: includeSessionsInPdf }));
    } catch {
      toast.error(action === "print" ? "Failed to prepare PDF for printing" : "Failed to generate PDF");
    } finally {
      setBusy(false);
    }
  };

  const applyQuickRange = (days: number, granularity: ConsumptionGranularity) => {
    const today = new Date();
    updateParam({
      startDate: format(subDays(today, days - 1), "yyyy-MM-dd'T'00:00:00"),
      endDate: format(today, "yyyy-MM-dd'T'23:59:59"),
      granularity,
    });
  };

  const { summary } = report;

  return (
    <div className="flex flex-col gap-3 p-1 sm:p-2 w-full h-full min-h-0 flex-1 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-20 shrink-0 rounded-2xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => router.push("/Report")} className="shrink-0">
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
          <Button variant="outline" size="sm" onClick={() => setCatalogOpen(true)} className="h-9 gap-1.5">
            <SlidersHorizontal className="size-3.5" /> Configure
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportOnOffCsv(report)} className="h-9 gap-1.5">
            <FileSpreadsheet className="size-3.5" /> CSV
          </Button>
          <div className="flex items-center gap-2 h-9 rounded-md border bg-background px-2.5">
            <Switch id="pdf-sessions-toggle" checked={includeSessionsInPdf} onCheckedChange={setIncludeSessionsInPdf} />
            <label htmlFor="pdf-sessions-toggle" className="text-xs font-medium cursor-pointer select-none whitespace-nowrap">
              Include Sessions
            </label>
          </div>
          <Button variant="outline" size="sm" disabled={!metadata || printingPdf} onClick={() => runPdf("print")} className="h-9 gap-1.5">
            {printingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Printer className="size-3.5" />} Print PDF
          </Button>
          <Button size="sm" disabled={!metadata || downloadingPdf} onClick={() => runPdf("download")} className="h-9 gap-1.5 text-white">
            {downloadingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />} Export PDF
          </Button>
        </div>
      </div>

      {/* Quick View Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground mr-1">Quick View:</span>
          <Button
            variant={report.totalDays === 7 && report.granularity === ConsumptionGranularity.DAILY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => applyQuickRange(7, ConsumptionGranularity.DAILY)}
          >
            7 Days (Daily)
          </Button>
          <Button
            variant={report.totalDays === 30 && report.granularity === ConsumptionGranularity.WEEKLY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => applyQuickRange(30, ConsumptionGranularity.WEEKLY)}
          >
            30 Days (7-7 Weekly)
          </Button>
          <Button
            variant={report.totalDays === 30 && report.granularity === ConsumptionGranularity.DAILY ? "default" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={() => applyQuickRange(30, ConsumptionGranularity.DAILY)}
          >
            30 Days (Daily)
          </Button>
        </div>

        <div className="flex items-center gap-1.5">
          {([ConsumptionGranularity.DAILY, ConsumptionGranularity.WEEKLY, ConsumptionGranularity.MONTHLY] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => updateParam({ granularity: g })}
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Clock className="size-3.5 text-emerald-600" /> Total Runtime
          </p>
          <p className="text-xl font-bold">{formatDuration(summary.totalRunSeconds)}</p>
          <p className="text-[11px] text-muted-foreground">
            {summary.totalRunHours.toFixed(2)} hrs
            {summary.changePercent !== null ? ` • ${summary.changePercent > 0 ? "+" : ""}${summary.changePercent}% vs prev` : ""}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Power className="size-3.5 text-primary" /> Utilization
          </p>
          <p className="text-xl font-bold">{summary.utilizationPercent.toFixed(1)}%</p>
          <p className="text-[11px] text-muted-foreground">Off time: {formatDuration(summary.totalOffSeconds)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Play className="size-3.5 text-blue-600" /> Start Cycles
          </p>
          <p className="text-xl font-bold">{summary.totalStartCount}</p>
          <p className="text-[11px] text-muted-foreground">0 → 1 transitions recorded</p>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Timer className="size-3.5 text-amber-600" /> Longest Run
          </p>
          <p className="text-xl font-bold">{formatDuration(summary.longestSessionSeconds)}</p>
          <p className="text-[11px] text-muted-foreground">Avg run: {formatDuration(summary.averageSessionSeconds)}</p>
        </div>
      </div>

      {/* Dashboard Tabs: Chart / Table / Sessions */}
      <Tabs defaultValue="chart" className="w-full flex-1 min-h-0 flex flex-col gap-3">
        <TabsList className="shrink-0 w-fit">
          <TabsTrigger value="chart" className="gap-1.5">
            <BarChart3 className="size-3.5" /> Chart
          </TabsTrigger>
          <TabsTrigger value="table" className="gap-1.5">
            <Table2 className="size-3.5" /> Table
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-1.5">
            <List className="size-3.5" /> Sessions
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px] h-4">
              {report.sessions.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chart" className="space-y-3 mt-0 flex-1 min-h-0 overflow-y-auto">
          <OnOffChart report={report} />
          <OnOffTagCards report={report} />
        </TabsContent>

        <TabsContent value="table" className="mt-0 flex-1 min-h-0 flex flex-col">
          <div className="rounded-2xl border bg-card overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="px-4 py-3 border-b flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-semibold">Period Breakdown</h3>
                <p className="text-xs text-muted-foreground">Runtime duration, hours, start cycles, and log counts per period.</p>
              </div>
              <Badge variant="secondary" className="text-xs">
                {report.rows.length} rows
              </Badge>
            </div>
            <DataTable
              columns={periodColumns}
              data={report.rows}
              compact
              pageSize={12}
              showEmptyRows={false}
              className="flex-1 min-h-0"
              tableClassName="min-h-0"
              rowClassName="h-9"
            />
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="mt-0 flex-1 min-h-0 flex flex-col">
          <div className="rounded-2xl border bg-card overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="px-4 py-3 border-b flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-semibold">ON-OFF Sessions</h3>
                <p className="text-xs text-muted-foreground">Each 1 (start) → 0 (stop) run cycle.</p>
              </div>
              <Badge variant="secondary" className="text-xs">
                {report.sessions.length} sessions
              </Badge>
            </div>
            <DataTable
              columns={sessionColumns}
              data={report.sessions}
              compact
              pageSize={15}
              showEmptyRows={false}
              className="flex-1 min-h-0"
              tableClassName="min-h-0"
              rowClassName="h-9"
              emptyMessage="No ON sessions recorded in the selected date range."
            />
          </div>
        </TabsContent>
      </Tabs>

      <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
    </div>
  );
}
