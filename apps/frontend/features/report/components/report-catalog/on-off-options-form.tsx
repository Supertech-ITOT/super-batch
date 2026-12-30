"use client";

import { Clock, Power, SlidersHorizontal } from "lucide-react";
import { Label } from "@/common/components/ui/label";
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
  dayStartHour: number;
  onDayStartHour: (h: number) => void;
  includePreviousPeriod: boolean;
  onIncludePreviousPeriod: (v: boolean) => void;
  goodQualityOnly: boolean;
  onGoodQualityOnly: (v: boolean) => void;
  showLogs: boolean;
  onShowLogs: (v: boolean) => void;
  showBadQuality: boolean;
  onShowBadQuality: (v: boolean) => void;
  showSessions: boolean;
  onShowSessions: (v: boolean) => void;
};

const ON_OFF_EXAMPLE: CalcExampleRow[] = [
  { time: "08:00", value: "1 (ON)", detail: "Start cycle #1", result: "-" },
  { time: "10:30", value: "0 (OFF)", detail: "Stop cycle #1", result: "2h 30m" },
  { time: "14:00", value: "1 (ON)", detail: "Start cycle #2", result: "-" },
  { time: "15:15", value: "0 (OFF)", detail: "Stop cycle #2", result: "1h 15m" },
];

export default function OnOffOptionsForm(p: Props) {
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

      <section className="space-y-1 max-w-xs">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <Clock className="size-4 text-primary" /> Day Window
        </Label>
        <ReportDayWindowSelect value={p.dayStartHour} onChange={p.onDayStartHour} />
      </section>

      <section className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <Power className="size-4 text-primary" /> How Runtime is Calculated
        </Label>
        <ReportCalcExampleTable
          title="Example: 0 → 1 Start & 1 → 0 Stop cycles"
          subtitle="Carries initial state across days"
          valueHeader="Tag Value"
          detailHeader="Detection"
          resultHeader="Runtime Added"
          rows={ON_OFF_EXAMPLE}
          totalLabel="Daily Total (2 Starts)"
          totalValue="3h 45m (3.75 hrs)"
        />
      </section>

      <section className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <SlidersHorizontal className="size-4 text-primary" /> Data &amp; Column Options
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <ReportSwitchRow title="Compare Previous Period" description="Show % trend vs prior window" checked={p.includePreviousPeriod} onCheckedChange={p.onIncludePreviousPeriod} />
          <ReportSwitchRow title="Good Quality Only" description="Exclude BAD/uncertain logs" checked={p.goodQualityOnly} onCheckedChange={p.onGoodQualityOnly} />
          <ReportSwitchRow title="Show Logs" description="Calculate & include Logs column" checked={p.showLogs} onCheckedChange={p.onShowLogs} />
          <ReportSwitchRow title="Show Bad Quality" description="Calculate & include Bad Quality column" checked={p.showBadQuality} onCheckedChange={p.onShowBadQuality} />
          <ReportSwitchRow title="Show Sessions" description="Build & include ON-OFF session history in UI, PDF & CSV" checked={p.showSessions} onCheckedChange={p.onShowSessions} className="sm:col-span-2" />
        </div>
      </section>
    </div>
  );
}
