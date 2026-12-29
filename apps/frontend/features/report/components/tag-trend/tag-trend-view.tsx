"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { format, subDays, subHours, subMinutes } from "date-fns";
import { ChartLine, Loader2, Table2 } from "lucide-react";
import { Badge } from "@/common/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/common/components/ui/tabs";
import { DataTable } from "@/common/components/data-table/data-table";
import { useGetTags } from "@/features/plant/tag/hooks/use-tag";
import { useTagTrend } from "../../hooks/use-tag-trend";
import TagTrendHeader, { type DurationPreset } from "./tag-trend-header";
import TagTrendKpiCards from "./tag-trend-kpi-cards";
import TagTrendChart from "./tag-trend-chart";
import { getTagTrendColumns } from "./tag-trend-table-columns";
import { exportTagTrendCsv } from "./tag-trend-export.utils";

const toLocalIso = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm:ss");

const PRESET_MINUTES: Partial<Record<DurationPreset, number>> = {
  "15m": 15,
  "1h": 60,
  "6h": 360,
  "24h": 1440,
  "7d": 10080,
};

function rangeForPreset(preset: DurationPreset): { start: string; end: string } {
  const now = new Date();
  const end = toLocalIso(now);
  switch (preset) {
    case "15m":
      return { start: toLocalIso(subMinutes(now, 15)), end };
    case "6h":
      return { start: toLocalIso(subHours(now, 6)), end };
    case "24h":
      return { start: toLocalIso(subHours(now, 24)), end };
    case "7d":
      return { start: toLocalIso(subDays(now, 7)), end };
    case "1h":
    default:
      return { start: toLocalIso(subHours(now, 1)), end };
  }
}

export default function TagTrendView() {
  const { data: tags = [], isLoading: tagsLoading } = useGetTags();
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [preset, setPreset] = useState<DurationPreset>("1h");
  const [customRange, setCustomRange] = useState(() => rangeForPreset("1h"));
  const [goodQualityOnly, setGoodQualityOnly] = useState(false);
  const [liveRefresh, setLiveRefresh] = useState(false);
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(5000);
  const [secondsLeft, setSecondsLeft] = useState(5);

  // Auto-select up to 2 historized tags on first load for instant comparison view
  useEffect(() => {
    if (!tags.length || selectedTagIds.length > 0) return;
    const historized = tags.filter((t) => t.isHistorized).slice(0, 2);
    if (historized.length > 0) {
      setSelectedTagIds(historized.map((t) => t.id));
    }
  }, [tags, selectedTagIds.length]);

  const query = useMemo(() => {
    if (!selectedTagIds.length) return null;
    const durationMinutes = preset !== "custom" ? PRESET_MINUTES[preset] : undefined;
    if (durationMinutes) {
      return { tagIds: selectedTagIds, durationMinutes, goodQualityOnly };
    }
    return {
      tagIds: selectedTagIds,
      startDate: customRange.start,
      endDate: customRange.end,
      goodQualityOnly,
    };
  }, [selectedTagIds, preset, customRange, goodQualityOnly]);

  const { data: logs = [], isLoading: logsLoading, isFetching, dataUpdatedAt } = useTagTrend(query, liveRefresh, refreshIntervalMs);

  // Live countdown ticker until next auto-refresh
  useEffect(() => {
    if (!liveRefresh) return;
    const totalSeconds = Math.max(1, Math.round(refreshIntervalMs / 1000));
    setSecondsLeft(totalSeconds);
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? totalSeconds : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [liveRefresh, refreshIntervalMs, dataUpdatedAt]);

  const selectedTags = useMemo(() => tags.filter((t) => selectedTagIds.includes(t.id)), [tags, selectedTagIds]);
  const reversedLogs = useMemo(() => [...logs].reverse(), [logs]);
  const unitByTagId = useMemo(() => Object.fromEntries(tags.map((t) => [t.id, t.engineeringUnit ?? ""])), [tags]);
  const columns = useMemo(() => getTagTrendColumns(unitByTagId), [unitByTagId]);

  const handleSelectedTagsChange = useCallback((ids: number[]) => {
    setSelectedTagIds(ids);
  }, []);

  const handlePresetChange = useCallback((next: DurationPreset) => {
    setPreset(next);
    if (next !== "custom") {
      setCustomRange(rangeForPreset(next));
    } else {
      setLiveRefresh(false);
    }
  }, []);

  const handleLiveChange = useCallback(
    (val: boolean) => {
      setLiveRefresh(val);
      if (val && preset === "custom") {
        setPreset("15m");
        setCustomRange(rangeForPreset("15m"));
      }
    },
    [preset],
  );

  const handleExportCsv = useCallback(() => {
    const windowRange = preset !== "custom" ? rangeForPreset(preset) : customRange;
    exportTagTrendCsv(logs, windowRange.start, windowRange.end);
  }, [logs, preset, customRange]);

  return (
    <div className="flex flex-col gap-3 p-1 sm:p-2 w-full lg:h-full lg:min-h-0 lg:flex-1 lg:overflow-hidden">
      <TagTrendHeader
        tags={tags}
        selectedTagIds={selectedTagIds}
        onSelectedTagsChange={handleSelectedTagsChange}
        preset={preset}
        onPresetChange={handlePresetChange}
        startDate={customRange.start}
        endDate={customRange.end}
        onDateChange={(start, end) => setCustomRange({ start, end })}
        goodQualityOnly={goodQualityOnly}
        onGoodQualityChange={setGoodQualityOnly}
        liveRefresh={liveRefresh}
        onLiveRefreshChange={handleLiveChange}
        refreshIntervalMs={refreshIntervalMs}
        onRefreshIntervalChange={setRefreshIntervalMs}
        onExportCsv={handleExportCsv}
        canExport={logs.length > 0}
      />

      <TagTrendKpiCards logs={logs} selectedCount={selectedTagIds.length} />

      <Tabs defaultValue="chart" className="w-full rounded-2xl border bg-card px-4 py-3 flex flex-col gap-3 lg:flex-1 lg:min-h-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ChartLine className="text-primary size-4.5" />
            <strong className="text-sm font-semibold text-primary sm:text-base">Tag Telemetry</strong>
            {liveRefresh && (
              <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px] gap-1 tabular-nums" variant="outline">
                {isFetching && <Loader2 className="size-2.5 animate-spin" />}
                {isFetching ? "Refreshing..." : `Refresh in ${secondsLeft}s`}
              </Badge>
            )}
          </div>
          <TabsList className="grid h-auto w-full grid-cols-2 bg-background! sm:flex sm:w-auto">
            <TabsTrigger value="chart" className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm">
              <ChartLine className="size-4" /> Chart
            </TabsTrigger>
            <TabsTrigger value="table" className="gap-1.5 px-3 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm">
              <Table2 className="size-4" /> Table
              <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px] h-4">{logs.length}</Badge>
            </TabsTrigger>
          </TabsList>
        </div>

        {tagsLoading || (logsLoading && logs.length === 0 && selectedTagIds.length > 0) ? (
          <div className="flex flex-1 items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" />
            Loading tag telemetry...
          </div>
        ) : selectedTagIds.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed py-20 text-sm text-muted-foreground">
            Select one or more tags above to view live and historical trends.
          </div>
        ) : (
          <>
            <TabsContent value="chart" className="mt-0 flex flex-col lg:flex-1 lg:min-h-0 data-[state=inactive]:hidden">
              <TagTrendChart logs={logs} selectedTags={selectedTags} />
            </TabsContent>

            <TabsContent value="table" className="mt-0 flex flex-col lg:flex-1 lg:min-h-0 data-[state=inactive]:hidden">
              <DataTable
                columns={columns}
                data={reversedLogs}
                compact
                pageSize={15}
                showEmptyRows={false}
                className="flex-1 min-h-0"
                tableClassName="min-h-0"
                rowClassName="h-9"
                emptyMessage="No tag readings recorded for the selected duration."
              />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
