"use client";

import ActiveBatchTable from "./active-batch-table";
import BatchStatusCard from "./batch-status-card";
import ScheduledBatchBar from "./scheduled-batch-bar";
import ProductionInsightsCard from "./production-insights-card";
import BatchThroughputChart from "./batch-throughput-chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { useState } from "react";
import { InsightPeriod, PERIODS } from "../type/dashboard.types";
import { Label } from "@/common/components/ui/label";
import { CalendarDays } from "lucide-react";

export default function DashboardView() {
  const [period, setPeriod] = useState<InsightPeriod>("SEVEN_DAYS");
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col gap-3 overflow-y-auto pr-0.5 xl:overflow-hidden xl:pr-0">
      {/* Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border bg-background px-3 py-2 shadow-xs sm:px-4">
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays className="size-4 shrink-0 text-primary" />
          <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
            Showing metrics for the selected time period
          </p>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Label htmlFor="dashboard-period" className="text-xs font-semibold text-primary sm:text-sm">
            Period
          </Label>
          <Select value={period} onValueChange={(value) => setPeriod(value as InsightPeriod)}>
            <SelectTrigger id="dashboard-period" className="h-8 w-32 shrink-0 text-xs sm:w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Status Cards */}
      <div className="shrink-0">
        <BatchStatusCard period={period} />
      </div>

      {/* Row 1: Active Batches + Upcoming Batches */}
      <div className="grid shrink-0 grid-cols-1 gap-3 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]">
        <div className="min-h-[300px] min-w-0 xl:min-h-0">
          <ActiveBatchTable />
        </div>
        <div className="min-h-[260px] min-w-0 xl:min-h-0">
          <ScheduledBatchBar />
        </div>
      </div>

      {/* Row 2: Production Insights + Throughput Chart */}
      <div className="grid shrink-0 grid-cols-1 gap-3 pb-2 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] xl:pb-0">
        <div className="min-h-[240px] min-w-0 xl:min-h-0">
          <ProductionInsightsCard period={period} />
        </div>
        <div className="min-h-[280px] min-w-0 xl:min-h-0">
          <BatchThroughputChart period={period} />
        </div>
      </div>
    </div>
  );
}
