"use client";

import { memo, useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Switch } from "@/common/components/ui/switch";
import { TagResponse } from "@/features/plant/tag/types/tag.types";
import { TagLogEntry } from "../../types/tag-trend.types";
import { formatShortTime, formatTrendTimestamp } from "./tag-trend-export.utils";

const LINE_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899"];
const MAX_CHART_POINTS = 350;

const parseNumeric = (value: string): number | null => {
  const lower = value.trim().toLowerCase();
  if (lower === "true") return 1;
  if (lower === "false") return 0;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

type ChartPoint = Record<string, string | number | null>;

function downsample(points: ChartPoint[], maxPoints: number): ChartPoint[] {
  if (points.length <= maxPoints) return points;
  const step = Math.ceil(points.length / maxPoints);
  const result: ChartPoint[] = [];
  for (let i = 0; i < points.length; i += step) {
    result.push(points[i]);
  }
  if (result[result.length - 1] !== points[points.length - 1]) {
    result.push(points[points.length - 1]);
  }
  return result;
}

type Props = {
  logs: TagLogEntry[];
  selectedTags: TagResponse[];
};

function TagTrendChart({ logs, selectedTags }: Props) {
  const [dualAxis, setDualAxis] = useState(selectedTags.length === 2);

  const { chartData, totalPoints } = useMemo(() => {
    const map = new Map<string, ChartPoint>();
    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      const numeric = parseNumeric(log.value);
      if (numeric === null) continue;
      const key = log.timestamp;
      let point = map.get(key);
      if (!point) {
        point = { timestamp: key, shortTime: formatShortTime(key) };
        map.set(key, point);
      }
      point[log.tagName] = numeric;
    }
    const all = Array.from(map.values());
    return { chartData: downsample(all, MAX_CHART_POINTS), totalPoints: all.length };
  }, [logs]);

  if (!chartData.length) {
    return (
      <div className="flex h-80 flex-1 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
        No numeric or boolean readings found in the selected duration.
      </div>
    );
  }

  const canDualAxis = selectedTags.length >= 2;
  const showDots = chartData.length <= 36;

  return (
    <div className="flex flex-1 min-h-0 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 shrink-0">
        <span className="text-[11px] text-muted-foreground">
          {totalPoints > chartData.length
            ? `Showing ${chartData.length} sampled points from ${totalPoints.toLocaleString()} timestamps`
            : `${totalPoints.toLocaleString()} timestamp(s)`}
        </span>

        {canDualAxis && (
          <div className="flex items-center gap-2">
            <Switch id="dual-y-axis" checked={dualAxis} onCheckedChange={setDualAxis} />
            <label htmlFor="dual-y-axis" className="text-xs font-medium text-muted-foreground cursor-pointer select-none">
              Dual Y-Axis (2 PV scale)
            </label>
          </div>
        )}
      </div>

      <div className="w-full h-85 sm:h-105 lg:h-full lg:flex-1 lg:min-h-85">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: dualAxis && canDualAxis ? 12 : 16, left: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" strokeOpacity={0.1} />
            <XAxis
              dataKey="shortTime"
              tick={{ fontSize: 11, fill: "currentColor" }}
              tickLine={false}
              axisLine={{ stroke: "currentColor", strokeOpacity: 0.15 }}
              minTickGap={28}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "currentColor" }} tickLine={false} axisLine={false} width={52} />
            {dualAxis && canDualAxis && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 11, fill: "currentColor" }}
                tickLine={false}
                axisLine={false}
                width={52}
              />
            )}
            <Tooltip
              labelFormatter={(_, payload) => {
                const rawTs = payload?.[0]?.payload?.timestamp;
                return rawTs ? formatTrendTimestamp(String(rawTs)) : "";
              }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid var(--border)",
                backgroundColor: "var(--card)",
                color: "var(--foreground)",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            {selectedTags.map((tag, index) => (
              <Line
                key={tag.id}
                yAxisId={dualAxis && canDualAxis && index === 1 ? "right" : "left"}
                type="monotone"
                dataKey={tag.tagName}
                name={tag.engineeringUnit ? `${tag.tagName} (${tag.engineeringUnit})` : tag.tagName}
                stroke={LINE_COLORS[index % LINE_COLORS.length]}
                strokeWidth={2}
                dot={showDots ? { r: 2.5 } : false}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default memo(TagTrendChart);
