"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, LineChart as LineChartIcon, TrendingUp } from "lucide-react";
import { cn } from "@/common/lib/utils";
import ReportChartTooltip from "./report-chart-tooltip";
import { getSeriesColor } from "./report-chart-colors";

export type TrendChartSeries = {
  key: string;
  name: string;
};

type ChartMode = "bar" | "area" | "line";

type Props = {
  title: string;
  subtitle: string;
  series: TrendChartSeries[];
  data: Record<string, string | number | null>[];
  previousDataKey?: string;
  hasPrevious?: boolean;
  targetValue?: number | null;
  targetLabel?: string;
  yTickFormatter?: (value: number) => string;
  formatValue: (value: number) => string;
};

const MODES = [
  { mode: "bar", label: "Bar", icon: BarChart3 },
  { mode: "area", label: "Area", icon: TrendingUp },
  { mode: "line", label: "Line", icon: LineChartIcon },
] as const;

export default function ReportTrendChart({
  title,
  subtitle,
  series,
  data,
  previousDataKey,
  hasPrevious = false,
  targetValue = null,
  targetLabel,
  yTickFormatter,
  formatValue,
}: Props) {
  const [chartMode, setChartMode] = useState<ChartMode>("bar");
  const [showPrevious, setShowPrevious] = useState(hasPrevious);
  const isSingle = series.length === 1;

  const sortedSeries = useMemo(
    () => [...series].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })),
    [series],
  );

  const commonAxis = (
    <>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" strokeOpacity={0.08} />
      <XAxis
        dataKey="label"
        tick={{ fontSize: 11, fill: "currentColor" }}
        tickLine={false}
        axisLine={{ stroke: "currentColor", strokeOpacity: 0.15 }}
        interval="preserveStartEnd"
      />
      <YAxis tick={{ fontSize: 11, fill: "currentColor" }} tickLine={false} axisLine={false} width={60} tickFormatter={yTickFormatter} />
      <Tooltip
        cursor={{ fill: "currentColor", fillOpacity: 0.05 }}
        wrapperStyle={{ zIndex: 50, pointerEvents: "none" }}
        content={<ReportChartTooltip formatValue={formatValue} />}
      />
      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} itemSorter={() => 0} />
      {targetValue !== null && (
        <ReferenceLine
          y={targetValue}
          stroke="var(--destructive)"
          strokeDasharray="5 5"
          label={{ value: targetLabel ?? `Target ${targetValue}`, position: "insideTopRight", fill: "var(--destructive)", fontSize: 11 }}
        />
      )}
    </>
  );

  const showPrevSeries = Boolean(previousDataKey && isSingle && showPrevious && hasPrevious);

  return (
    <div className="relative z-10 rounded-2xl border bg-card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          {previousDataKey && hasPrevious && isSingle && (
            <button
              type="button"
              onClick={() => setShowPrevious((v) => !v)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                showPrevious ? "border-primary/40 bg-primary/10 text-primary" : "bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              Prev Period
            </button>
          )}
          <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
            {MODES.map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setChartMode(mode)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                  chartMode === mode ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full h-72 sm:h-90">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === "bar" ? (
            <BarChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {sortedSeries.map((s, idx) => (
                <Bar key={s.key} dataKey={s.key} name={s.name} fill={getSeriesColor(idx)} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              ))}
              {showPrevSeries && (
                <Bar dataKey={previousDataKey!} name="Previous Period" fill="#cbd5e1" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              )}
            </BarChart>
          ) : chartMode === "area" ? (
            <AreaChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {sortedSeries.map((s, idx) => {
                const color = getSeriesColor(idx);
                return (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.name}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.18}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                );
              })}
              {showPrevSeries && (
                <Area
                  type="monotone"
                  dataKey={previousDataKey!}
                  name="Previous Period"
                  stroke="#94a3b8"
                  fill="#cbd5e1"
                  fillOpacity={0.08}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
              )}
            </AreaChart>
          ) : (
            <LineChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {sortedSeries.map((s, idx) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={getSeriesColor(idx)}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              ))}
              {showPrevSeries && (
                <Line
                  type="monotone"
                  dataKey={previousDataKey!}
                  name="Previous Period"
                  stroke="#94a3b8"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
