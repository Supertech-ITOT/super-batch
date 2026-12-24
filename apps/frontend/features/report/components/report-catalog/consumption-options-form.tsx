"use client";

import { CalendarDays } from "lucide-react";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { Switch } from "@/common/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/common/components/ui/select";
import { cn } from "@/common/lib/utils";
import {
  ConsumptionCalculationMode,
  ConsumptionGranularity,
} from "../../types/consumption-report.types";

export type PresetKey = "7d" | "14d" | "30d" | "custom";

type Props = {
  preset: PresetKey;
  onPreset: (p: PresetKey) => void;
  startDate: string;
  endDate: string;
  rangeDays: number;
  onStartDate: (v: string) => void;
  onEndDate: (v: string) => void;
  granularity: ConsumptionGranularity;
  onGranularity: (g: ConsumptionGranularity) => void;
  calculationMode: ConsumptionCalculationMode;
  onCalculationMode: (m: ConsumptionCalculationMode) => void;
  unit: string;
  onUnit: (v: string) => void;
  costPerUnit: string;
  onCostPerUnit: (v: string) => void;
  targetPerPeriod: string;
  onTargetPerPeriod: (v: string) => void;
  includePreviousPeriod: boolean;
  onIncludePreviousPeriod: (v: boolean) => void;
  goodQualityOnly: boolean;
  onGoodQualityOnly: (v: boolean) => void;
  dayStartHour: number;
  onDayStartHour: (h: number) => void;
};

const PRESETS: { key: PresetKey; label: string }[] = [
  { key: "7d", label: "7 Days" },
  { key: "14d", label: "14 Days" },
  { key: "30d", label: "30 Days" },
  { key: "custom", label: "Custom" },
];

const GRANULARITIES: { value: ConsumptionGranularity; label: string; hint: string }[] = [
  { value: ConsumptionGranularity.HOURLY, label: "Hourly", hint: "≤ 7 days" },
  { value: ConsumptionGranularity.DAILY, label: "Daily", hint: "Day by day" },
  { value: ConsumptionGranularity.WEEKLY, label: "7-Day (Weekly)", hint: "7-7 chunks" },
  { value: ConsumptionGranularity.MONTHLY, label: "Monthly", hint: "By month" },
];

export default function ConsumptionOptionsForm(p: Props) {
  const hourlyDisabled = p.rangeDays > 7;

  return (
    <div className="lg:col-span-7 flex flex-col gap-4">
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <CalendarDays className="size-4 text-muted-foreground" /> Date Range
          {p.rangeDays > 0 && (
            <span className="text-xs font-normal text-muted-foreground">
              ({p.rangeDays} day{p.rangeDays === 1 ? "" : "s"})
            </span>
          )}
        </Label>
        <div className="grid grid-cols-4 gap-2">
          {PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => p.onPreset(item.key)}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
                p.preset === item.key
                  ? "border-primary bg-primary/10 text-primary"
                  : "bg-background hover:bg-muted text-muted-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Start Date &amp; Time</Label>
            <Input type="datetime-local" value={p.startDate} onChange={(e) => p.onStartDate(e.target.value)} className="h-9" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">End Date &amp; Time</Label>
            <Input type="datetime-local" value={p.endDate} min={p.startDate} onChange={(e) => p.onEndDate(e.target.value)} className="h-9" />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-semibold">Breakdown Interval</Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {GRANULARITIES.map((g) => (
            <button
              key={g.value}
              type="button"
              disabled={g.value === ConsumptionGranularity.HOURLY && hourlyDisabled}
              onClick={() => p.onGranularity(g.value)}
              className={cn(
                "rounded-lg border px-2.5 py-2 text-left transition-colors disabled:opacity-40 disabled:pointer-events-none",
                p.granularity === g.value ? "border-primary bg-primary/10 text-primary" : "bg-background hover:bg-muted"
              )}
            >
              <div className="text-xs font-medium">{g.label}</div>
              <div className="text-[10px] text-muted-foreground">{g.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-semibold">Calculation Mode</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { mode: ConsumptionCalculationMode.TOTALIZER, title: "Totalizer (Meter)", desc: "Positive reading deltas with reset handling." },
            { mode: ConsumptionCalculationMode.DELTA, title: "Delta / Pulse", desc: "Sums every logged value per period." },
          ].map((m) => (
            <button
              key={m.mode}
              type="button"
              onClick={() => p.onCalculationMode(m.mode)}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                p.calculationMode === m.mode ? "border-primary bg-primary/10" : "bg-background hover:bg-muted"
              )}
            >
              <div className="text-xs font-semibold">{m.title}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Day Window (Start)</Label>
          <Select value={String(p.dayStartHour)} onValueChange={(v) => p.onDayStartHour(Number(v))}>
            <SelectTrigger className="h-9 w-full">
              <SelectValue placeholder="Select window" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">07:00 – 07:00 (7-7)</SelectItem>
              <SelectItem value="6">06:00 – 06:00</SelectItem>
              <SelectItem value="8">08:00 – 08:00</SelectItem>
              <SelectItem value="0">00:00 – 24:00</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Unit (optional)</Label>
          <Input value={p.unit} onChange={(e) => p.onUnit(e.target.value)} placeholder="kWh, m³, L, kg" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Cost / Unit</Label>
          <Input type="number" min="0" step="any" value={p.costPerUnit} onChange={(e) => p.onCostPerUnit(e.target.value)} placeholder="e.g. 8.5" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Target / Period</Label>
          <Input type="number" min="0" step="any" value={p.targetPerPeriod} onChange={(e) => p.onTargetPerPeriod(e.target.value)} placeholder="e.g. 500" className="h-9" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
          <div>
            <p className="text-xs font-medium">Compare Previous Period</p>
            <p className="text-[10px] text-muted-foreground">Show % trend vs prior window</p>
          </div>
          <Switch checked={p.includePreviousPeriod} onCheckedChange={p.onIncludePreviousPeriod} />
        </div>
        <div className="flex items-center justify-between rounded-lg border px-3 py-2.5">
          <div>
            <p className="text-xs font-medium">Good Quality Only</p>
            <p className="text-[10px] text-muted-foreground">Exclude BAD/uncertain logs</p>
          </div>
          <Switch checked={p.goodQualityOnly} onCheckedChange={p.onGoodQualityOnly} />
        </div>
      </div>
    </div>
  );
}
