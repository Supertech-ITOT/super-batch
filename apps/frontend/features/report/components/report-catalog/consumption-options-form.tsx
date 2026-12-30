"use client";

import { Calculator, SlidersHorizontal } from "lucide-react";
import { Input } from "@/common/components/ui/input";
import { Label } from "@/common/components/ui/label";
import { cn } from "@/common/lib/utils";
import { ConsumptionCalculationMode } from "../../types/consumption-report.types";
import {
  ReportCalcExampleTable,
  ReportDateRangeSection,
  ReportDayWindowSelect,
  ReportSwitchRow,
  type CalcExampleRow,
  type PresetKey,
} from "./report-config-sections";

export type { PresetKey };

type Props = {
  preset: PresetKey;
  onPreset: (p: PresetKey) => void;
  startDate: string;
  endDate: string;
  rangeDays: number;
  onDateRange: (start: string, end: string) => void;
  calculationMode: ConsumptionCalculationMode;
  onCalculationMode: (m: ConsumptionCalculationMode) => void;
  costPerUnit: string;
  onCostPerUnit: (v: string) => void;
  targetPerPeriod: string;
  onTargetPerPeriod: (v: string) => void;
  includePreviousPeriod: boolean;
  onIncludePreviousPeriod: (v: boolean) => void;
  goodQualityOnly: boolean;
  onGoodQualityOnly: (v: boolean) => void;
  showShare: boolean;
  onShowShare: (v: boolean) => void;
  showLogs: boolean;
  onShowLogs: (v: boolean) => void;
  showBadQuality: boolean;
  onShowBadQuality: (v: boolean) => void;
  dayStartHour: number;
  onDayStartHour: (h: number) => void;
};

const TOTALIZER_EXAMPLE: CalcExampleRow[] = [
  { time: "07:00", value: "100", detail: "Start baseline", result: "+0" },
  { time: "10:00", value: "120", detail: "120 - 100", result: "+20" },
  { time: "14:00", value: "150", detail: "150 - 120", result: "+30" },
  { time: "18:00", value: "190", detail: "190 - 150", result: "+40" },
];

const DELTA_EXAMPLE: CalcExampleRow[] = [
  { time: "07:00", value: "10", detail: "Add reading", result: "+10" },
  { time: "10:00", value: "15", detail: "Add reading", result: "+15" },
  { time: "14:00", value: "20", detail: "Add reading", result: "+20" },
  { time: "18:00", value: "5", detail: "Add reading", result: "+5" },
];

export default function ConsumptionOptionsForm(p: Props) {
  const isTotalizer = p.calculationMode === ConsumptionCalculationMode.TOTALIZER;

  return (
    <div className="lg:col-span-7 flex flex-col gap-5">
      <ReportDateRangeSection
        preset={p.preset}
        onPreset={p.onPreset}
        startDate={p.startDate}
        endDate={p.endDate}
        rangeDays={p.rangeDays}
        onDateRange={p.onDateRange}
      />

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-xs font-medium text-muted-foreground">Day Window</Label>
          <ReportDayWindowSelect value={p.dayStartHour} onChange={p.onDayStartHour} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-medium text-muted-foreground">Cost / Unit</Label>
          <Input type="number" min="0" step="any" value={p.costPerUnit} onChange={(e) => p.onCostPerUnit(e.target.value)} placeholder="e.g. 8.5" className="h-9" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-medium text-muted-foreground">Target / Day</Label>
          <Input type="number" min="0" step="any" value={p.targetPerPeriod} onChange={(e) => p.onTargetPerPeriod(e.target.value)} placeholder="e.g. 500" className="h-9" />
        </div>
      </section>

      <section className="space-y-2.5">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <Calculator className="size-4 text-primary" /> Calculation Mode
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { mode: ConsumptionCalculationMode.TOTALIZER, title: "Totalizer (Meter)", desc: "For running counters that keep increasing (e.g. kWh, flow meter)." },
            { mode: ConsumptionCalculationMode.DELTA, title: "Delta / Pulse", desc: "For tags where each log is already the usage since the last log." },
          ].map((m) => (
            <button
              key={m.mode}
              type="button"
              onClick={() => p.onCalculationMode(m.mode)}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                p.calculationMode === m.mode ? "border-primary bg-primary/10" : "bg-background hover:bg-muted",
              )}
            >
              <div className={cn("text-xs font-semibold", p.calculationMode === m.mode && "text-primary")}>{m.title}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{m.desc}</div>
            </button>
          ))}
        </div>
        <ReportCalcExampleTable
          title={`Example: How ${isTotalizer ? "Totalizer" : "Delta"} calculates a day`}
          subtitle={isTotalizer ? "Uses prev day's close & handles resets" : "Sums all logged values"}
          valueHeader="Tag Value"
          detailHeader="Calculation"
          resultHeader="Added"
          rows={isTotalizer ? TOTALIZER_EXAMPLE : DELTA_EXAMPLE}
          totalLabel="Daily Total"
          totalValue={isTotalizer ? "90" : "50"}
        />
      </section>

      <section className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <SlidersHorizontal className="size-4 text-primary" /> Data &amp; Column Options
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <ReportSwitchRow title="Compare Previous Period" description="Show % trend vs prior window" checked={p.includePreviousPeriod} onCheckedChange={p.onIncludePreviousPeriod} />
          <ReportSwitchRow title="Good Quality Only" description="Exclude BAD/uncertain logs" checked={p.goodQualityOnly} onCheckedChange={p.onGoodQualityOnly} />
          <ReportSwitchRow title="Show Share %" description="Calculate & include Share % column" checked={p.showShare} onCheckedChange={p.onShowShare} />
          <ReportSwitchRow title="Show Logs" description="Calculate & include Logs column" checked={p.showLogs} onCheckedChange={p.onShowLogs} />
          <ReportSwitchRow title="Show Bad Quality" description="Calculate & include Bad Quality column" checked={p.showBadQuality} onCheckedChange={p.onShowBadQuality} className="sm:col-span-2" />
        </div>
      </section>
    </div>
  );
}
