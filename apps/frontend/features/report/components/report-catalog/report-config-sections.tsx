"use client";

import { CalendarDays } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Label } from "@/common/components/ui/label";
import { Switch } from "@/common/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { DateRangeInput } from "@/common/components/form/date-range-input";
import { cn } from "@/common/lib/utils";

export type PresetKey = "7d" | "14d" | "30d" | "custom";

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "7d", label: "7 Days" },
  { key: "14d", label: "14 Days" },
  { key: "30d", label: "30 Days" },
  { key: "custom", label: "Custom" },
];

export function ReportDateRangeSection({
  preset,
  onPreset,
  startDate,
  endDate,
  rangeDays,
  onDateRange,
}: {
  preset: PresetKey;
  onPreset: (p: PresetKey) => void;
  startDate: string;
  endDate: string;
  rangeDays: number;
  onDateRange: (start: string, end: string) => void;
}) {
  return (
    <section className="space-y-2">
      <Label className="text-sm font-semibold flex items-center gap-1.5">
        <CalendarDays className="size-4 text-primary" /> Date Range
        {rangeDays > 0 && (
          <span className="text-xs font-normal text-muted-foreground">
            ({rangeDays} day{rangeDays === 1 ? "" : "s"})
          </span>
        )}
      </Label>
      <div className="grid grid-cols-4 gap-2">
        {PRESETS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onPreset(item.key)}
            className={cn(
              "rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
              preset === item.key
                ? "border-primary bg-primary/10 text-primary"
                : "bg-background hover:bg-muted text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="pt-1">
        <DateRangeInput
          value={{
            fromDate: startDate ? parseISO(startDate) : undefined,
            toDate: endDate ? parseISO(endDate) : undefined,
          }}
          onChange={({ fromDate, toDate }) =>
            onDateRange(
              fromDate ? format(fromDate, "yyyy-MM-dd") : "",
              toDate ? format(toDate, "yyyy-MM-dd") : "",
            )
          }
          placeholder="Select start & end date"
        />
        <p className="text-[10px] text-muted-foreground mt-1">
          Date only. Start and end time are applied automatically from the Day Window below.
        </p>
      </div>
    </section>
  );
}

export function ReportDayWindowSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (hour: number) => void;
}) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
      <SelectTrigger className="h-9 w-full">
        <SelectValue placeholder="Select window" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="7">07:00 - 07:00 (7-7)</SelectItem>
        <SelectItem value="6">06:00 - 06:00</SelectItem>
        <SelectItem value="8">08:00 - 08:00</SelectItem>
        <SelectItem value="0">00:00 - 24:00</SelectItem>
      </SelectContent>
    </Select>
  );
}

export function ReportSwitchRow({
  title,
  description,
  checked,
  onCheckedChange,
  className,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between rounded-lg border px-3 py-2.5", className)}>
      <div>
        <p className="text-xs font-medium">{title}</p>
        <p className="text-[10px] text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export interface CalcExampleRow {
  time: string;
  value: string;
  detail: string;
  result: string;
}

export function ReportCalcExampleTable({
  title,
  subtitle,
  valueHeader,
  detailHeader,
  resultHeader,
  rows,
  totalLabel,
  totalValue,
}: {
  title: string;
  subtitle: string;
  valueHeader: string;
  detailHeader: string;
  resultHeader: string;
  rows: CalcExampleRow[];
  totalLabel: string;
  totalValue: string;
}) {
  return (
    <div className="rounded-lg border bg-muted/20 overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b bg-muted/40">
        <span className="text-[11px] font-semibold">{title}</span>
        <span className="text-[10px] text-muted-foreground">{subtitle}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="py-1.5 px-3 text-left font-medium">Time</th>
              <th className="py-1.5 px-3 text-right font-medium">{valueHeader}</th>
              <th className="py-1.5 px-3 text-left font-medium">{detailHeader}</th>
              <th className="py-1.5 px-3 text-right font-medium">{resultHeader}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.time} className="border-b last:border-b-0">
                <td className="py-1 px-3 font-mono text-muted-foreground">{row.time}</td>
                <td className="py-1 px-3 text-right tabular-nums">{row.value}</td>
                <td className="py-1 px-3 text-muted-foreground">{row.detail}</td>
                <td className="py-1 px-3 text-right font-medium tabular-nums">{row.result}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t bg-primary/5 font-semibold">
              <td colSpan={3} className="py-1.5 px-3 text-left">
                {totalLabel}
              </td>
              <td className="py-1.5 px-3 text-right text-primary tabular-nums">{totalValue}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
