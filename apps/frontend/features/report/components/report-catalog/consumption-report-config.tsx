"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";
import { ArrowLeft, FileBarChart2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { useGetTags } from "@/features/plant/tag/hooks/use-tag";
import { showApiError } from "@/common/lib/show-api-error";
import { useSeedSampleTagLogs } from "../../hooks/use-consumption-report";
import { ConsumptionCalculationMode, ConsumptionGranularity } from "../../types/consumption-report.types";
import TagMultiSelect from "./tag-multi-select";
import ConsumptionOptionsForm, { type PresetKey } from "./consumption-options-form";

type Props = {
  onBack: () => void;
  onClose: () => void;
};

const toStartOfDayInput = (d: Date) => format(d, "yyyy-MM-dd'T'00:00");
const toEndOfDayInput = (d: Date) => format(d, "yyyy-MM-dd'T'23:59");
const normalizeToDateTime = (value: string, endOfDay: boolean) => {
  if (!value) return value;
  if (value.includes("T")) {
    return value.length === 16 ? `${value}:${endOfDay ? "59" : "00"}` : value;
  }
  return `${value}T${endOfDay ? "23:59:59" : "00:00:00"}`;
};

export default function ConsumptionReportConfig({ onBack, onClose }: Props) {
  const router = useRouter();
  const { data: tags = [], isLoading: tagsLoading } = useGetTags();
  const seedMutation = useSeedSampleTagLogs();
  const today = useMemo(() => new Date(), []);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [preset, setPreset] = useState<PresetKey>("30d");
  const [startDate, setStartDate] = useState(toStartOfDayInput(subDays(today, 29)));
  const [endDate, setEndDate] = useState(toEndOfDayInput(today));
  const [granularity, setGranularity] = useState(ConsumptionGranularity.WEEKLY);
  const [calculationMode, setCalculationMode] = useState(ConsumptionCalculationMode.TOTALIZER);
  const [unit, setUnit] = useState("kWh");
  const [costPerUnit, setCostPerUnit] = useState("");
  const [targetPerPeriod, setTargetPerPeriod] = useState("");
  const [includePreviousPeriod, setIncludePreviousPeriod] = useState(true);
  const [goodQualityOnly, setGoodQualityOnly] = useState(false);
  const [dayStartHour, setDayStartHour] = useState(7);

  const rangeDays = useMemo(() => {
    try {
      return startDate && endDate ? differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1 : 0;
    } catch {
      return 0;
    }
  }, [startDate, endDate]);

  const applyPreset = (next: PresetKey) => {
    setPreset(next);
    if (next === "custom") return;
    const days = next === "7d" ? 7 : next === "14d" ? 14 : 30;
    setStartDate(toStartOfDayInput(subDays(today, days - 1)));
    setEndDate(toEndOfDayInput(today));
    if (next === "7d" && granularity === ConsumptionGranularity.WEEKLY) setGranularity(ConsumptionGranularity.DAILY);
    if (next === "30d" && granularity === ConsumptionGranularity.HOURLY) setGranularity(ConsumptionGranularity.WEEKLY);
  };

  const handleSeedSample = async () => {
    if (!selectedTagIds.length) return toast.info("Select at least one tag first.");
    try {
      const res = await seedMutation.mutateAsync({ tagIds: selectedTagIds, days: 60, calculationMode, readingsPerDay: 24, replaceExisting: true });
      toast.success("Sample TagLog data ready", {
        description: `Created ${res.data.logsCreated.toLocaleString()} readings across ${res.data.tagsSeeded} tag(s).`,
      });
    } catch (err) {
      showApiError(err);
    }
  };

  const handleGenerate = () => {
    if (!selectedTagIds.length) return toast.error("Please select at least one tag.");
    if (!startDate || !endDate || endDate < startDate) return toast.error("Please choose a valid date range.");
    const params = new URLSearchParams({
      tagIds: selectedTagIds.join(","),
      startDate: normalizeToDateTime(startDate, false),
      endDate: normalizeToDateTime(endDate, true),
      granularity: granularity === ConsumptionGranularity.HOURLY && rangeDays > 7 ? ConsumptionGranularity.DAILY : granularity,
      mode: calculationMode,
      compare: includePreviousPeriod ? "1" : "0",
      goodOnly: goodQualityOnly ? "1" : "0",
      dayStartHour: String(dayStartHour),
    });
    if (unit.trim()) params.set("unit", unit.trim());
    if (costPerUnit.trim() && !Number.isNaN(Number(costPerUnit))) params.set("costPerUnit", costPerUnit.trim());
    if (targetPerPeriod.trim() && !Number.isNaN(Number(targetPerPeriod))) params.set("targetPerPeriod", targetPerPeriod.trim());
    onClose();
    router.push(`/Report/Consumption?${params.toString()}`);
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-3 border-b px-5 py-4 pr-12 shrink-0">
        <Button variant="ghost" size="icon" onClick={onBack} className="size-8 shrink-0">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-semibold truncate">Configure Consumption Report</h2>
            <Badge variant="secondary" className="text-[10px]">
              TagLog
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate">Pick tags, date range, and breakdown interval (7-7 weekly, daily, or monthly).</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 items-start">
          <TagMultiSelect
            tags={tags}
            isLoading={tagsLoading}
            selectedTagIds={selectedTagIds}
            onToggle={(id) => setSelectedTagIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))}
            onClear={() => setSelectedTagIds([])}
            onSeedSample={handleSeedSample}
            isSeeding={seedMutation.isPending}
          />
          <ConsumptionOptionsForm
            preset={preset}
            onPreset={applyPreset}
            startDate={startDate}
            endDate={endDate}
            rangeDays={rangeDays}
            onStartDate={(v) => {
              setPreset("custom");
              setStartDate(v);
            }}
            onEndDate={(v) => {
              setPreset("custom");
              setEndDate(v);
            }}
            granularity={granularity}
            onGranularity={setGranularity}
            calculationMode={calculationMode}
            onCalculationMode={setCalculationMode}
            unit={unit}
            onUnit={setUnit}
            costPerUnit={costPerUnit}
            onCostPerUnit={setCostPerUnit}
            targetPerPeriod={targetPerPeriod}
            onTargetPerPeriod={setTargetPerPeriod}
            includePreviousPeriod={includePreviousPeriod}
            onIncludePreviousPeriod={setIncludePreviousPeriod}
            goodQualityOnly={goodQualityOnly}
            onGoodQualityOnly={setGoodQualityOnly}
            dayStartHour={dayStartHour}
            onDayStartHour={setDayStartHour}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t px-5 py-3.5 bg-muted/20 shrink-0">
        <Button variant="outline" onClick={onBack}>
          Back to Reports
        </Button>
        <Button onClick={handleGenerate} disabled={!selectedTagIds.length} className="gap-2">
          <FileBarChart2 className="size-4" /> Generate Consumption Report
        </Button>
      </div>
    </div>
  );
}
