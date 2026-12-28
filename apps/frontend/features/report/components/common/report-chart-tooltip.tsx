"use client";

import { cn } from "@/common/lib/utils";

type PayloadItem = {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number | null;
  color?: string;
};

type Props = {
  active?: boolean;
  label?: string | number;
  payload?: PayloadItem[];
  formatValue?: (value: number) => string;
};

export default function ReportChartTooltip({ active, label, payload, formatValue }: Props) {
  if (!active || !payload?.length) return null;

  const count = payload.length;
  const gridCols = count > 12 ? "grid-cols-3" : count > 6 ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className="relative z-50 rounded-xl border bg-popover px-3.5 py-2.5 text-popover-foreground shadow-lg">
      {label !== undefined && (
        <div className="mb-2 border-b pb-1.5 text-xs font-semibold text-foreground">
          {String(label)}
        </div>
      )}
      <div className={cn("grid gap-x-5 gap-y-1.5 max-h-60 overflow-hidden", gridCols)}>
        {payload.map((entry, idx) => {
          const raw = entry.value;
          const formatted =
            typeof raw === "number"
              ? formatValue
                ? formatValue(raw)
                : raw.toFixed(2)
              : String(raw ?? "-");

          return (
            <div key={`${entry.dataKey ?? idx}`} className="flex items-center justify-between gap-3 text-xs min-w-36">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? "var(--primary)" }}
                />
                <span className="truncate text-muted-foreground">{String(entry.name ?? "")}</span>
              </div>
              <span className="font-semibold tabular-nums whitespace-nowrap">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
