"use client";

import { useRef, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { AnimatedCounter } from "@/common/components/animated-counter";
import { getTooltipPosition, InsightCardProps, STATUS_COLOR, TooltipPosition } from "./insight-card.types";
import InsightMiniChart from "./insight-mini-chart";
import InsightExplanationPanel from "./insight-explanation-panel";

function parseInsightValue(raw: string | number): { num: number; decimals: number; prefix: string; suffix: string } | null {
  if (typeof raw === "number") return { num: raw, decimals: Number.isInteger(raw) ? 0 : 2, prefix: "", suffix: "" };
  const match = raw.match(/^([^0-9+-]*)([+-]?[0-9,]+(?:\.[0-9]+)?)(.*)$/);
  if (!match) return null;
  const numericStr = match[2].replace(/,/g, "");
  const num = Number(numericStr);
  if (!Number.isFinite(num)) return null;
  const decIdx = numericStr.indexOf(".");
  return {
    num,
    decimals: decIdx >= 0 ? numericStr.length - decIdx - 1 : 0,
    prefix: match[1],
    suffix: match[3],
  };
}

export function InsightCard({
  title,
  value,
  change,
  description = "vs previous period",
  icon: Icon,
  status = "up",
  chart = [],
  chartType = "line",
  explanation,
}: InsightCardProps) {
  const color = STATUS_COLOR[status];
  const TrendIcon = status === "down" ? TrendingDown : TrendingUp;
  const triggerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<TooltipPosition | null>(null);

  const handleMouseEnter = () => {
    if (!explanation || !triggerRef.current) return;
    setTooltipPos(getTooltipPosition(triggerRef.current.getBoundingClientRect()));
    setOpen(true);
  };

  return (
    <div ref={triggerRef} onMouseEnter={handleMouseEnter} onMouseLeave={() => setOpen(false)} className="relative">
      <div className="relative flex min-h-0 overflow-hidden rounded-2xl border bg-background/60 p-3.5 shadow-sm transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md">
        <div
          className="pointer-events-none absolute -bottom-5 -right-5 size-20 rounded-full blur-3xl"
          style={{ backgroundColor: color, opacity: 0.2 }}
        />

        {chart.length > 0 && (
          <div className="pointer-events-none absolute bottom-2 right-2">
            <InsightMiniChart values={chart} type={chartType} status={status} />
          </div>
        )}

        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-2.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border bg-card" style={{ color }}>
              <Icon className="size-6" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-muted-foreground">{title}</p>
              <p className="mt-0.5 text-xl font-bold leading-none tracking-tight tabular-nums">
                {(() => {
                  const parsed = parseInsightValue(value);
                  return parsed ? (
                    <AnimatedCounter
                      value={parsed.num}
                      decimals={parsed.decimals}
                      prefix={parsed.prefix}
                      suffix={parsed.suffix}
                    />
                  ) : (
                    value
                  );
                })()}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[11px]">
            <span
              className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold"
              style={{ color, backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)` }}
            >
              <TrendIcon className="size-3" />
              {change}%
            </span>
            <span className="truncate text-muted-foreground">{description}</span>
          </div>
        </div>
      </div>

      {explanation && <InsightExplanationPanel open={open} explanation={explanation} position={tooltipPos} />}
    </div>
  );
}
