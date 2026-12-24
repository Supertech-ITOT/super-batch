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
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, LineChart as LineChartIcon, TrendingUp } from "lucide-react";
import { cn } from "@/common/lib/utils";
import { OnOffReportResponse } from "../../types/on-off-report.types";
import { formatDuration } from "./on-off-format.utils";

const SERIES_COLORS = [
  "var(--primary)",       // brand green
  "#5b84b1",              // steel blue
  "var(--primary-light)", // sage green
  "#64748b",              // slate gray
  "#c2955d",              // warm sand
  "#6ba39d",              // muted teal
  "#8e7fa3",              // dusty lavender
];

type ChartMode = "bar" | "area" | "line";

type Props = {
  report: OnOffReportResponse;
};

export default function OnOffChart({ report }: Props) {
  const [chartMode, setChartMode] = useState<ChartMode>("bar");
  const hasPrevious = report.summary.previousTotalRunSeconds !== null;
  const [showPrevious, setShowPrevious] = useState(hasPrevious);
  const isSingleTag = report.tags.length === 1;

  const chartData = useMemo(() => {
    return report.rows.map((row) => {
      const point: Record<string, string | number | null> = {
        label: row.label,
        totalRunHours: row.totalRunHours,
        previousTotalRunHours:
          row.previousTotalRunSeconds !== null ? Number((row.previousTotalRunSeconds / 3600).toFixed(2)) : null,
      };
      report.tags.forEach((tag) => {
        point[tag.tagName] = row.tagRunHours[tag.tagName] ?? 0;
      });
      return point;
    });
  }, [report]);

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
      <YAxis
        tick={{ fontSize: 11, fill: "currentColor" }}
        tickLine={false}
        axisLine={false}
        width={56}
        tickFormatter={(v) => `${v}h`}
      />
      <Tooltip
        contentStyle={{
          borderRadius: 12,
          border: "1px solid var(--border)",
          backgroundColor: "var(--card)",
          color: "var(--foreground)",
          fontSize: 12,
        }}
        formatter={(value) => {
          if (typeof value !== "number") return [String(value ?? "-")];
          return [formatDuration(Math.round(value * 3600))];
        }}
      />
      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
    </>
  );

  return (
    <div className="rounded-2xl border bg-card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Runtime Trend</h3>
          <p className="text-xs text-muted-foreground">
            {report.granularity === "WEEKLY"
              ? "7-day rolling weekly buckets"
              : `${report.granularity.charAt(0) + report.granularity.slice(1).toLowerCase()} runtime breakdown`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasPrevious && isSingleTag && (
            <button
              type="button"
              onClick={() => setShowPrevious((v) => !v)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                showPrevious
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              Prev Period
            </button>
          )}
          <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
            {(
              [
                { mode: "bar", label: "Bar", icon: BarChart3 },
                { mode: "area", label: "Area", icon: TrendingUp },
                { mode: "line", label: "Line", icon: LineChartIcon },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => setChartMode(item.mode)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    chartMode === item.mode
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-full h-72 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === "bar" ? (
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {report.tags.map((t, idx) => (
                <Bar
                  key={t.tagName}
                  dataKey={t.tagName}
                  name={t.name}
                  fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              ))}
              {isSingleTag && showPrevious && hasPrevious && (
                <Bar
                  dataKey="previousTotalRunHours"
                  name="Previous Period"
                  fill="#cbd5e1"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              )}
            </BarChart>
          ) : chartMode === "area" ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {report.tags.map((t, idx) => {
                const color = SERIES_COLORS[idx % SERIES_COLORS.length];
                return (
                  <Area
                    key={t.tagName}
                    type="monotone"
                    dataKey={t.tagName}
                    name={t.name}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.18}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                );
              })}
              {isSingleTag && showPrevious && hasPrevious && (
                <Area
                  type="monotone"
                  dataKey="previousTotalRunHours"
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
            <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
              {commonAxis}
              {report.tags.map((t, idx) => (
                <Line
                  key={t.tagName}
                  type="monotone"
                  dataKey={t.tagName}
                  name={t.name}
                  stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              ))}
              {isSingleTag && showPrevious && hasPrevious && (
                <Line
                  type="monotone"
                  dataKey="previousTotalRunHours"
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
