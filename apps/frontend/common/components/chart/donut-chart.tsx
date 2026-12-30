"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Pie, PieChart, Tooltip, type TooltipContentProps } from "recharts";
import { getChartColorByText } from "@/common/utils/color.util";
import { cn } from "@/common/lib/utils";

type DonutChartData = {
  label: string;
  value: number;
  fill?: string;
  isRemaining?: boolean;
};

type DonutMode = "kg" | "percent";
type QuantityType = "KG" | "PERCENTAGE";

type DonutChartProps = {
  title?: string;
  data: DonutChartData[];
  /** Batch size in KG (always fixed KG). */
  targetSize: number;
  /** How raw `data[].value` is stored in backend: KG (default) or PERCENTAGE. */
  quantityType?: QuantityType;
};

export default function DonutChart({ data, targetSize, quantityType = "KG" }: DonutChartProps) {
  const defaultMode: DonutMode = quantityType === "PERCENTAGE" ? "percent" : "kg";
  const [mode, setMode] = useState<DonutMode>(defaultMode);

  useEffect(() => {
    setMode(quantityType === "PERCENTAGE" ? "percent" : "kg");
  }, [quantityType]);

  // Normalize every material into BOTH kg and pct of batch target so switching modes is exact.
  const materialData = useMemo(
    () =>
      data.map((item) => {
        const kg = quantityType === "PERCENTAGE" ? (item.value / 100) * targetSize : item.value;
        const pct = quantityType === "PERCENTAGE" ? item.value : targetSize > 0 ? (item.value / targetSize) * 100 : 0;
        return {
          ...item,
          kg,
          pct,
          value: kg, // Pie slices use KG (proportional to pct when targetSize > 0)
          fill: item.fill ?? getChartColorByText(item.label),
        };
      }),
    [data, quantityType, targetSize],
  );

  const filledKg = useMemo(() => materialData.reduce((sum, item) => sum + item.kg, 0), [materialData]);
  const filledPct = useMemo(
    () =>
      quantityType === "PERCENTAGE"
        ? materialData.reduce((sum, item) => sum + item.pct, 0)
        : targetSize > 0
          ? (filledKg / targetSize) * 100
          : 0,
    [materialData, quantityType, filledKg, targetSize],
  );

  const remainingKg = Math.max(0, targetSize - filledKg);
  const exceededKg = Math.max(0, filledKg - targetSize);
  const remainingPct = Math.max(0, 100 - filledPct);
  const exceededPct = Math.max(0, filledPct - 100);
  const isOverTarget = quantityType === "PERCENTAGE" ? exceededPct > 0.01 : exceededKg > 0.005;

  const chartData = useMemo(() => {
    const sliceValue = (kg: number, pct: number) => (targetSize > 0 ? kg : pct);
    const items = materialData.map((item) => ({
      ...item,
      value: sliceValue(item.kg, item.pct),
    }));
    const remValue = targetSize > 0 ? remainingKg : remainingPct;
    if (remValue > 0.005) {
      items.push({
        label: "Remaining",
        value: remValue,
        kg: remainingKg,
        pct: remainingPct,
        fill: "var(--muted)",
        isRemaining: true,
      });
    }
    return items;
  }, [materialData, targetSize, remainingKg, remainingPct]);

  const formatMetric = useCallback(
    (kg: number, pct: number) => (mode === "percent" ? `${pct.toFixed(1)}%` : `${kg.toFixed(2)} KG`),
    [mode],
  );

  const renderTooltip = useCallback(({ active, payload }: TooltipContentProps) => {
    if (!active || !payload?.length) return null;
    const rawItem: unknown = payload[0]?.payload;
    if (typeof rawItem !== "object" || rawItem === null || !("label" in rawItem)) return null;

    const item = rawItem as { label: string; kg: number; pct: number; fill?: string; isRemaining?: boolean };
    const fill = item.isRemaining ? "var(--muted-foreground)" : (item.fill ?? getChartColorByText(item.label));

    return (
      <div className="min-w-48 overflow-hidden rounded-xl border border-border/50 bg-background/90 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-2.5 border-b px-3.5 py-2.5">
          <span className="h-3 w-3 shrink-0 rounded-full ring-2 ring-background" style={{ backgroundColor: fill }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">{item.label}</p>
            <p className="text-[10px] text-muted-foreground">{item.isRemaining ? "Target left to fill" : "Material"}</p>
          </div>
        </div>
        <div className="space-y-1.5 px-3.5 py-2.5 text-xs">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Weight</span>
            <span className="font-semibold tabular-nums">{item.kg.toFixed(2)} KG</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">% of Target</span>
            <span className="font-semibold tabular-nums" style={{ color: item.isRemaining ? undefined : fill }}>
              {item.pct.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>
    );
  }, []);

  if (!materialData.length) {
    return <div className="flex h-64 items-center justify-center rounded-xl text-sm text-muted-foreground">No materials available</div>;
  }

  return (
    <div className="flex h-full w-full flex-col gap-3 lg:flex-row">
      {/* Donut Chart */}
      <div className="relative h-60 flex-1 min-w-0 lg:h-auto lg:min-h-60">
        <PieChart responsive tabIndex={-1} style={{ width: "100%", height: "100%", outline: "none" }}>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius="58%"
            outerRadius="78%"
            paddingAngle={2}
            cornerRadius={6}
            stroke="none"
            isAnimationActive
            animationDuration={650}
            rootTabIndex={-1}
          />
          <Tooltip cursor={false} content={renderTooltip} wrapperStyle={{ zIndex: 20 }} />
        </PieChart>

        {/* Dead-center HTML overlay (always visible & sharp in Recharts responsive PieChart) */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className={cn("text-[11px] font-medium leading-tight", isOverTarget ? "text-destructive" : "text-muted-foreground")}>
            {isOverTarget ? "Over Target" : "Filled"}
          </span>
          <span className="mt-0.5 text-lg font-bold leading-tight tracking-tight text-foreground tabular-nums sm:text-xl">
            {mode === "percent" ? `${filledPct.toFixed(1)}%` : `${filledKg.toFixed(2)} KG`}
          </span>
          <span className={cn("mt-0.5 text-[10px] font-medium leading-tight tabular-nums", isOverTarget ? "text-destructive" : "text-muted-foreground")}>
            {isOverTarget
              ? mode === "percent"
                ? `+${exceededPct.toFixed(1)}% over`
                : `+${exceededKg.toFixed(2)} KG over`
              : mode === "percent"
                ? `${remainingPct.toFixed(1)}% left`
                : `${remainingKg.toFixed(2)} KG left`}
          </span>
        </div>
      </div>

      {/* Legend + Progress + Mode Switch */}
      <div className="flex w-full flex-col justify-between border-t lg:w-84 lg:shrink-0 lg:border-l lg:border-t-0">
        <div>
          <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-semibold sm:text-sm">Materials</h4>
              <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                {materialData.length}
              </span>
            </div>

            <div className="inline-flex rounded-lg border bg-background p-0.5">
              {(["kg", "percent"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors",
                    mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m === "kg" ? "KG" : "%"}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-36 overflow-y-auto scrollbar-none">
            {materialData.map((item, idx) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 border-b px-4 py-1.5 last:border-b-0 hover:bg-muted/40"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] text-white"
                    style={{ backgroundColor: item.fill }}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate text-xs sm:text-sm" title={item.label}>
                    {item.label}
                  </span>
                </div>
                <strong className="shrink-0 text-xs font-semibold tabular-nums sm:text-sm">
                  {formatMetric(item.kg, item.pct)}
                </strong>
              </div>
            ))}
          </div>
        </div>

        {/* Filled / Remaining / Batch Size footer */}
        <div className="space-y-1.5 border-t bg-muted/30 px-4 py-2.5 text-xs">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all duration-500", isOverTarget ? "bg-destructive" : "bg-primary")}
              style={{ width: `${Math.min(100, Math.max(0, filledPct))}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-semibold">
            <span className="text-muted-foreground">Filled</span>
            <span className={cn("tabular-nums", isOverTarget ? "text-destructive" : "text-primary")}>
              {mode === "percent"
                ? `${filledPct.toFixed(1)}% (${filledKg.toFixed(2)} KG)`
                : `${filledKg.toFixed(2)} KG (${filledPct.toFixed(1)}%)`}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{isOverTarget ? "Over Target" : "Remaining"}</span>
            <span className={cn("font-semibold tabular-nums", isOverTarget ? "text-destructive" : "text-foreground")}>
              {isOverTarget
                ? mode === "percent"
                  ? `+${exceededPct.toFixed(1)}%`
                  : `+${exceededKg.toFixed(2)} KG`
                : mode === "percent"
                  ? `${remainingPct.toFixed(1)}%`
                  : `${remainingKg.toFixed(2)} KG`}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Batch Size</span>
            <span className="font-medium tabular-nums">{targetSize.toFixed(2)} KG</span>
          </div>
        </div>
      </div>
    </div>
  );
}
