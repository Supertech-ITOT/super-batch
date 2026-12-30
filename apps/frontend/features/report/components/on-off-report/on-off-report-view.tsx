"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format, subDays } from "date-fns";
import { ChartColumnBig, List, SlidersHorizontal, Table2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import { DataTable } from "@/common/components/data-table/data-table";
import FeedbackState from "@/common/components/feedback-state";
import { useGetMetadata } from "../../hooks/use-report-export";
import { useOnOffReport } from "../../hooks/use-on-off-report";
import { OnOffReportRequest } from "../../types/on-off-report.types";
import ReportCatalogDialog from "../report-catalog/report-catalog-dialog";
import ReportAnalyticsSkeleton from "../common/report-analytics-skeleton";
import { exportOnOffCsv } from "./export/on-off-format.utils";
import { downloadOnOffPdf, printOnOffPdf } from "./export/on-off-export.utils";
import { getOnOffPeriodColumns } from "./table/on-off-period-columns";
import { getOnOffSessionColumns } from "./table/on-off-session-columns";
import OnOffHeader from "./on-off-header";
import OnOffKpiCards from "./cards/on-off-kpi-cards";
import OnOffChart from "./chart/on-off-chart";
import OnOffTagCards from "./cards/on-off-tag-cards";

const toDateTime = (val: string, endOfDay: boolean) =>
  val.includes("T") ? (val.length === 16 ? `${val}:${endOfDay ? "59" : "00"}` : val) : `${val}T${endOfDay ? "23:59:59" : "00:00:00"}`;

export default function OnOffReportView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [printingPdf, setPrintingPdf] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [includeSessionsInPdf, setIncludeSessionsInPdf] = useState(true);

  const columnOptions = useMemo(
    () => ({
      showLogs: searchParams.get("showLogs") !== "0",
      showBadQuality: searchParams.get("showBadQuality") !== "0",
      showSessions: searchParams.get("showSessions") !== "0",
    }),
    [searchParams],
  );

  const request = useMemo<OnOffReportRequest | null>(() => {
    const tagIds = (searchParams.get("tagIds") ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!tagIds.length) return null;
    const today = new Date();
    return {
      tagIds,
      startDate: toDateTime(searchParams.get("startDate") ?? format(subDays(today, 6), "yyyy-MM-dd'T'00:00:00"), false),
      endDate: toDateTime(searchParams.get("endDate") ?? format(today, "yyyy-MM-dd'T'23:59:59"), true),
      includePreviousPeriod: searchParams.get("compare") !== "0",
      goodQualityOnly: searchParams.get("goodOnly") === "1",
      showLogs: columnOptions.showLogs,
      showBadQuality: columnOptions.showBadQuality,
      showSessions: columnOptions.showSessions,
      dayStartHour:
        searchParams.get("dayStartHour") !== null && Number.isFinite(Number(searchParams.get("dayStartHour")))
          ? Number(searchParams.get("dayStartHour"))
          : 7,
    };
  }, [searchParams, columnOptions]);

  const { data: report, isLoading, isError } = useOnOffReport(request);
  const { data: metadata } = useGetMetadata();
  const periodColumns = useMemo(
    () => (report ? getOnOffPeriodColumns(report, columnOptions) : []),
    [report, columnOptions],
  );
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
    return <ReportAnalyticsSkeleton />;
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
    if (!metadata) return;
    const setBusy = action === "print" ? setPrintingPdf : setDownloadingPdf;
    try {
      setBusy(true);
      const opts = {
        includeSessions: columnOptions.showSessions && includeSessionsInPdf,
        showLogs: columnOptions.showLogs,
        showBadQuality: columnOptions.showBadQuality,
      };
      await (action === "print" ? printOnOffPdf(report, metadata, opts) : downloadOnOffPdf(report, metadata, opts));
    } catch {
      toast.error(action === "print" ? "Failed to prepare PDF for printing" : "Failed to generate PDF");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-1 sm:p-2 w-full lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-hidden">
      <OnOffHeader
        report={report}
        canExportPdf={Boolean(metadata)}
        downloadingPdf={downloadingPdf}
        printingPdf={printingPdf}
        showSessionsEnabled={columnOptions.showSessions}
        includeSessionsInPdf={includeSessionsInPdf}
        onToggleSessionsInPdf={setIncludeSessionsInPdf}
        onConfigure={() => setCatalogOpen(true)}
        onDownloadPdf={() => runPdf("download")}
        onExportCsv={() => exportOnOffCsv(report, columnOptions)}
        onPrint={() => runPdf("print")}
        onQuickRange={(days) => {
          const today = new Date();
          updateParam({
            startDate: format(subDays(today, days - 1), "yyyy-MM-dd'T'00:00:00"),
            endDate: format(today, "yyyy-MM-dd'T'23:59:59"),
          });
        }}
      />

      <OnOffKpiCards report={report} />

      <Tabs defaultValue="chart" className="w-full rounded-2xl border bg-card px-4 py-3 flex flex-col gap-3 lg:flex-1 lg:min-h-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between shrink-0">
          <div className="flex flex-row gap-2 items-center">
            <ChartColumnBig className="text-primary size-4.5" />
            <strong className="text-sm font-semibold text-primary sm:text-base">ON-OFF Analytics</strong>
          </div>
          <TabsList className={columnOptions.showSessions ? "grid h-auto w-full grid-cols-3 bg-background! sm:flex sm:w-auto" : "grid h-auto w-full grid-cols-2 bg-background! sm:flex sm:w-auto"}>
            <TabsTrigger value="chart" className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm">
              <ChartColumnBig className="size-4" /> Chart
            </TabsTrigger>
            <TabsTrigger value="table" className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm">
              <Table2 className="size-4" /> Table
            </TabsTrigger>
            {columnOptions.showSessions && (
              <TabsTrigger value="sessions" className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm">
                <List className="size-4" /> Sessions
                <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px] h-4">{report.sessions.length}</Badge>
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="chart" className="space-y-3 mt-0 lg:flex-1 lg:min-h-0 lg:overflow-y-auto data-[state=inactive]:hidden">
          <OnOffChart report={report} />
          <OnOffTagCards report={report} />
        </TabsContent>

        <TabsContent value="table" className="mt-0 flex flex-col lg:flex-1 lg:min-h-0 data-[state=inactive]:hidden">
          <div className="rounded-2xl border bg-card overflow-hidden flex flex-col lg:flex-1 lg:min-h-0">
            <div className="px-4 py-3 border-b flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-semibold">Period Breakdown</h3>
                <p className="text-xs text-muted-foreground">Runtime duration, hours, start cycles, and log counts per period.</p>
              </div>
              <Badge variant="secondary" className="text-xs">{report.rows.length} rows</Badge>
            </div>
            <DataTable columns={periodColumns} data={report.rows} compact pageSize={12} showEmptyRows={false} className="flex-1 min-h-0" tableClassName="min-h-0" rowClassName="h-9" />
          </div>
        </TabsContent>

        {columnOptions.showSessions && (
          <TabsContent value="sessions" className="mt-0 flex flex-col lg:flex-1 lg:min-h-0 data-[state=inactive]:hidden">
            <div className="rounded-2xl border bg-card overflow-hidden flex flex-col lg:flex-1 lg:min-h-0">
              <div className="px-4 py-3 border-b flex items-center justify-between shrink-0">
                <div>
                  <h3 className="text-sm font-semibold">ON-OFF Sessions</h3>
                  <p className="text-xs text-muted-foreground">Each 1 (start) → 0 (stop) run cycle.</p>
                </div>
                <Badge variant="secondary" className="text-xs">{report.sessions.length} sessions</Badge>
              </div>
              <DataTable columns={sessionColumns} data={report.sessions} compact pageSize={12} showEmptyRows={false} className="flex-1 min-h-0" tableClassName="min-h-0" rowClassName="h-9" emptyMessage="No ON sessions recorded in the selected date range." />
            </div>
          </TabsContent>
        )}
      </Tabs>

      <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
    </div>
  );
}
