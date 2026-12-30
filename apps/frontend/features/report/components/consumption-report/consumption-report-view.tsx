"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format, subDays } from "date-fns";
import { ChartColumnBig, SlidersHorizontal, Table2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import FeedbackState from "@/common/components/feedback-state";
import { useGetMetadata } from "../../hooks/use-report-export";
import { useConsumptionReport } from "../../hooks/use-consumption-report";
import { ConsumptionCalculationMode, ConsumptionReportRequest } from "../../types/consumption-report.types";
import ReportCatalogDialog from "../report-catalog/report-catalog-dialog";
import ReportAnalyticsSkeleton from "../common/report-analytics-skeleton";
import ConsumptionChart from "./chart/consumption-chart";
import ConsumptionHeader from "./consumption-header";
import ConsumptionKpiCards from "./cards/consumption-kpi-cards";
import ConsumptionTagCards from "./cards/consumption-tag-cards";
import ConsumptionBreakdownTable from "./table/consumption-breakdown-table";
import { downloadConsumptionPdf, exportConsumptionCsv, printConsumptionPdf } from "./export/consumption-export.utils";

export default function ConsumptionReportView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [printingPdf, setPrintingPdf] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const columnOptions = useMemo(
    () => ({
      showShare: searchParams.get("showShare") !== "0",
      showLogs: searchParams.get("showLogs") !== "0",
      showBadQuality: searchParams.get("showBadQuality") !== "0",
    }),
    [searchParams],
  );

  const request = useMemo<ConsumptionReportRequest | null>(() => {
    const tagIds = (searchParams.get("tagIds") ?? "")
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!tagIds.length) return null;
    const today = new Date();
    const rawMode = (searchParams.get("mode") ?? "TOTALIZER").toUpperCase();
    const cost = searchParams.get("costPerUnit");
    const target = searchParams.get("targetPerPeriod");
    const rawStart = searchParams.get("startDate") ?? format(subDays(today, 29), "yyyy-MM-dd'T'00:00:00");
    const rawEnd = searchParams.get("endDate") ?? format(today, "yyyy-MM-dd'T'23:59:59");
    const toDateTime = (val: string, endOfDay: boolean) =>
      val.includes("T") ? (val.length === 16 ? `${val}:${endOfDay ? "59" : "00"}` : val) : `${val}T${endOfDay ? "23:59:59" : "00:00:00"}`;
    return {
      tagIds,
      startDate: toDateTime(rawStart, false),
      endDate: toDateTime(rawEnd, true),
      calculationMode: Object.values(ConsumptionCalculationMode).includes(rawMode as ConsumptionCalculationMode)
        ? (rawMode as ConsumptionCalculationMode)
        : ConsumptionCalculationMode.TOTALIZER,
      unit: searchParams.get("unit") ?? undefined,
      costPerUnit: cost && !Number.isNaN(Number(cost)) ? Number(cost) : undefined,
      targetPerPeriod: target && !Number.isNaN(Number(target)) ? Number(target) : undefined,
      includePreviousPeriod: searchParams.get("compare") !== "0",
      goodQualityOnly: searchParams.get("goodOnly") === "1",
      showShare: columnOptions.showShare,
      showLogs: columnOptions.showLogs,
      showBadQuality: columnOptions.showBadQuality,
      dayStartHour:
        Number.isFinite(Number(searchParams.get("dayStartHour"))) && searchParams.get("dayStartHour") !== null
          ? Number(searchParams.get("dayStartHour"))
          : 7,
    };
  }, [searchParams, columnOptions]);

  const { data: report, isLoading, isError } = useConsumptionReport(request);
  const { data: metadata } = useGetMetadata();

  const updateParam = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => params.set(k, v));
    router.replace(`/Report/Consumption?${params.toString()}`);
  };

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-10 text-center">
        <FeedbackState variant="empty" />
        <p className="text-sm text-muted-foreground">No tags configured for this Consumption Report yet.</p>
        <Button onClick={() => setCatalogOpen(true)} className="gap-2">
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
      await (action === "print"
        ? printConsumptionPdf(report, metadata, columnOptions)
        : downloadConsumptionPdf(report, metadata, columnOptions));
    } catch {
      toast.error(action === "print" ? "Failed to prepare PDF for printing" : "Failed to generate PDF");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-1 sm:p-2 w-full lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-hidden">
      <ConsumptionHeader
        report={report}
        canExportPdf={Boolean(metadata)}
        downloadingPdf={downloadingPdf}
        printingPdf={printingPdf}
        onConfigure={() => setCatalogOpen(true)}
        onDownloadPdf={() => runPdf("download")}
        onExportCsv={() => exportConsumptionCsv(report, columnOptions)}
        onPrint={() => runPdf("print")}
        showLogs={columnOptions.showLogs}
        onQuickRange={(days) => {
          const today = new Date();
          updateParam({
            startDate: format(subDays(today, days - 1), "yyyy-MM-dd'T'00:00:00"),
            endDate: format(today, "yyyy-MM-dd'T'23:59:59"),
          });
        }}
      />
      <ConsumptionKpiCards report={report} />
      <Tabs defaultValue="chart" className="w-full rounded-2xl border bg-card px-4 py-3 flex flex-col gap-3 lg:flex-1 lg:min-h-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between shrink-0">
          <div className="flex flex-row gap-2 items-center">
            <ChartColumnBig className="text-primary size-4.5" />
            <strong className="text-sm font-semibold text-primary sm:text-base">Consumption Analytics</strong>
          </div>
          <TabsList className="grid h-auto w-full grid-cols-2 bg-background! sm:flex sm:w-auto">
            <TabsTrigger
              value="chart"
              className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm"
            >
              <ChartColumnBig className="size-4" /> Chart
            </TabsTrigger>
            <TabsTrigger
              value="table"
              className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm"
            >
              <Table2 className="size-4" /> Table
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="chart" className="space-y-3 mt-0 lg:flex-1 lg:min-h-0 lg:overflow-y-auto data-[state=inactive]:hidden">
          <ConsumptionChart report={report} />
          <ConsumptionTagCards report={report} showShare={columnOptions.showShare} />
        </TabsContent>
        <TabsContent value="table" className="mt-0 flex flex-col lg:flex-1 lg:min-h-0 data-[state=inactive]:hidden">
          <ConsumptionBreakdownTable report={report} options={columnOptions} />
        </TabsContent>
      </Tabs>
      <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
    </div>
  );
}
