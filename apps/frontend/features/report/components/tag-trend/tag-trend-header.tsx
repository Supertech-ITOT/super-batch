"use client";

import { useMemo, useState } from "react";
import { FileSpreadsheet, Filter, Radio } from "lucide-react";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Input } from "@/common/components/ui/input";
import { Switch } from "@/common/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/common/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { Separator } from "@/common/components/ui/separator";
import SearchableSelect, { type SearchableSelectOption } from "@/common/components/form/searchable-select";
import { cn } from "@/common/lib/utils";
import { TagResponse } from "@/features/plant/tag/types/tag.types";

export type DurationPreset = "15m" | "1h" | "6h" | "24h" | "7d" | "custom";

type Props = {
  tags: TagResponse[];
  selectedTagIds: number[];
  onSelectedTagsChange: (ids: number[]) => void;
  preset: DurationPreset;
  onPresetChange: (preset: DurationPreset) => void;
  startDate: string;
  endDate: string;
  onDateChange: (start: string, end: string) => void;
  goodQualityOnly: boolean;
  onGoodQualityChange: (value: boolean) => void;
  liveRefresh: boolean;
  onLiveRefreshChange: (value: boolean) => void;
  refreshIntervalMs: number;
  onRefreshIntervalChange: (ms: number) => void;
  onExportCsv: () => void;
  canExport: boolean;
};

const REFRESH_INTERVALS = [
  { value: 2000, label: "2s" },
  { value: 5000, label: "5s" },
  { value: 10000, label: "10s" },
  { value: 30000, label: "30s" },
  { value: 60000, label: "1m" },
];

const PRESETS: { value: DurationPreset; label: string }[] = [
  { value: "15m", label: "15m" },
  { value: "1h", label: "1h" },
  { value: "6h", label: "6h" },
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
];

export default function TagTrendHeader({
  tags,
  selectedTagIds,
  onSelectedTagsChange,
  preset,
  onPresetChange,
  startDate,
  endDate,
  onDateChange,
  goodQualityOnly,
  onGoodQualityChange,
  liveRefresh,
  onLiveRefreshChange,
  refreshIntervalMs,
  onRefreshIntervalChange,
  onExportCsv,
  canExport,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false);

  const tagOptions = useMemo<SearchableSelectOption<number>[]>(() => {
    return [...tags]
      .sort((a, b) => Number(b.isHistorized) - Number(a.isHistorized))
      .map((tag) => ({
        value: tag.id,
        label: tag.tagName,
        description: [tag.description, tag.engineeringUnit].filter(Boolean).join(" • "),
        badge: tag.isHistorized ? "LOGGED" : undefined,
        badgeClassName: "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
        keywords: tag.controlModuleName ?? undefined,
      }));
  }, [tags]);

  return (
    <div className="lg:sticky lg:top-0 lg:z-20 shrink-0 space-y-2.5 bg-background">
      <div className="rounded-2xl border bg-card p-3.5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center min-w-0 flex-1">
          <div className="min-w-0 shrink-0">
            <h1 className="text-base font-bold tracking-tight sm:text-lg">Tag Trend & Telemetry</h1>
            <p className="text-[11px] text-muted-foreground">Live & historical multi-tag PV comparison from TagLog.</p>
          </div>

          {/* Shared SearchableSelect (multi-select with badges & descriptions) */}
          <div className="w-full sm:max-w-xs lg:ml-4">
            <SearchableSelect<number>
              multiSelect
              compact
              value={selectedTagIds}
              options={tagOptions}
              onChange={(value) => {
                if (Array.isArray(value)) {
                  onSelectedTagsChange(value);
                } else if (typeof value === "number") {
                  onSelectedTagsChange([value]);
                } else {
                  onSelectedTagsChange([]);
                }
              }}
              placeholder="Choose tags to compare..."
              searchPlaceholder="Search tag name, description..."
              emptyText="No matching tags found."
              className="h-9!"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={liveRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => onLiveRefreshChange(!liveRefresh)}
            className={cn("h-9 gap-1.5 text-xs", liveRefresh && "bg-emerald-600 hover:bg-emerald-700 text-white")}
          >
            <Radio className={cn("size-3.5", liveRefresh && "animate-pulse")} />
            Live
          </Button>

          {liveRefresh && (
            <Select value={String(refreshIntervalMs)} onValueChange={(v) => onRefreshIntervalChange(Number(v))}>
              <SelectTrigger className="h-9 w-20 text-xs shadow-none focus:ring-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REFRESH_INTERVALS.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Popover open={filterOpen} onOpenChange={setFilterOpen}>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
                <Filter className="size-3.5" />
                Filters
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 rounded-2xl p-4 space-y-3">
              <div className="text-sm font-semibold">Duration & Quality</div>
              <Separator />
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">From Date & Time</label>
                <Input
                  type="datetime-local"
                  value={startDate.slice(0, 16)}
                  onChange={(e) => {
                    onPresetChange("custom");
                    onDateChange(`${e.target.value}:00`, endDate);
                  }}
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">To Date & Time</label>
                <Input
                  type="datetime-local"
                  value={endDate.slice(0, 16)}
                  onChange={(e) => {
                    onPresetChange("custom");
                    onDateChange(startDate, `${e.target.value}:59`);
                  }}
                  className="h-8 text-xs"
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="trend-good-quality" className="text-xs font-medium cursor-pointer select-none">
                  Good Quality Only
                </label>
                <Switch id="trend-good-quality" checked={goodQualityOnly} onCheckedChange={onGoodQualityChange} />
              </div>
            </PopoverContent>
          </Popover>

          <Button type="button" variant="outline" size="sm" disabled={!canExport} onClick={onExportCsv} className="h-9 gap-1.5 text-xs">
            <FileSpreadsheet className="size-3.5" />
            CSV
          </Button>
        </div>
      </div>

      {/* Quick Duration Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground mr-1">Range:</span>
          {PRESETS.map((p) => (
            <Button
              key={p.value}
              type="button"
              size="sm"
              variant={preset === p.value ? "default" : "outline"}
              className="h-7 text-xs px-2.5 "
              onClick={() => onPresetChange(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {selectedTagIds.slice(0, 4).map((id) => {
            const tag = tags.find((t) => t.id === id);
            if (!tag) return null;
            return (
              <Badge key={id} variant="secondary" className="text-[10px]">
                {tag.tagName}
              </Badge>
            );
          })}
          {selectedTagIds.length > 4 && (
            <Badge variant="outline" className="text-[10px]">
              +{selectedTagIds.length - 4} more
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
