"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";
import { ArrowLeft, FileBarChart2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { useGetTags } from "@/features/plant/tag/hooks/use-tag";
import { ConsumptionCalculationMode } from "../../types/consumption-report.types";
import { normalizeDateRangeBound } from "../common/report-format.utils";
import { loadConsumptionConfig, saveConsumptionConfig } from "../common/report-storage.utils";
import TagMultiSelect from "./tag-multi-select";
import ConsumptionOptionsForm, { type PresetKey } from "./consumption-options-form";

type Props = {
  onBack: () => void;
  onClose: () => void;
};

const toDateInput = (d: Date) => format(d, "yyyy-MM-dd");

export default function ConsumptionReportConfig({ onBack, onClose }: Props) {
  const router = useRouter();
  const { data: tags = [], isLoading: tagsLoading } = useGetTags();
  const today = useMemo(() => new Date(), []);
  const saved = useMemo(() => loadConsumptionConfig(), []);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(() =>
    Array.isArray(saved?.selectedTagIds) ? saved.selectedTagIds : [],
  );
  const [preset, setPreset] = useState<PresetKey>(() => saved?.preset ?? "30d");
  const [startDate, setStartDate] = useState(() => saved?.startDate ?? toDateInput(subDays(today, 29)));
  const [endDate, setEndDate] = useState(() => saved?.endDate ?? toDateInput(today));
  const [calculationMode, setCalculationMode] = useState(
    () => saved?.calculationMode ?? ConsumptionCalculationMode.TOTALIZER,
  );
  const [costPerUnit, setCostPerUnit] = useState(() => saved?.costPerUnit ?? "");
  const [targetPerPeriod, setTargetPerPeriod] = useState(() => saved?.targetPerPeriod ?? "");
  const [includePreviousPeriod, setIncludePreviousPeriod] = useState(() => saved?.includePreviousPeriod ?? true);
  const [goodQualityOnly, setGoodQualityOnly] = useState(() => saved?.goodQualityOnly ?? false);
  const [showShare, setShowShare] = useState(() => saved?.showShare ?? true);
  const [showLogs, setShowLogs] = useState(() => saved?.showLogs ?? true);
  const [showBadQuality, setShowBadQuality] = useState(() => saved?.showBadQuality ?? true);
  const [dayStartHour, setDayStartHour] = useState(() => saved?.dayStartHour ?? 7);

  // Debounced persist so toggling/typing stays instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveConsumptionConfig({
        selectedTagIds,
        preset,
        startDate,
        endDate,
        calculationMode,
        costPerUnit,
        targetPerPeriod,
        includePreviousPeriod,
        goodQualityOnly,
        showShare,
        showLogs,
        showBadQuality,
        dayStartHour,
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [
    selectedTagIds,
    preset,
    startDate,
    endDate,
    calculationMode,
    costPerUnit,
    targetPerPeriod,
    includePreviousPeriod,
    goodQualityOnly,
    showShare,
    showLogs,
    showBadQuality,
    dayStartHour,
  ]);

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
    setStartDate(toDateInput(subDays(today, days - 1)));
    setEndDate(toDateInput(today));
  };

  const handleGenerate = () => {
    if (!selectedTagIds.length) return toast.error("Please select at least one tag.");
    if (!startDate || !endDate || endDate < startDate) return toast.error("Please choose a valid date range.");
    const params = new URLSearchParams({
      tagIds: selectedTagIds.join(","),
      startDate: normalizeDateRangeBound(startDate, false),
      endDate: normalizeDateRangeBound(endDate, true),
      mode: calculationMode,
      compare: includePreviousPeriod ? "1" : "0",
      goodOnly: goodQualityOnly ? "1" : "0",
      showShare: showShare ? "1" : "0",
      showLogs: showLogs ? "1" : "0",
      showBadQuality: showBadQuality ? "1" : "0",
      dayStartHour: String(dayStartHour),
    });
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
          <p className="text-xs text-muted-foreground truncate">Pick tags, date range, and day window for day-by-day consumption analysis.</p>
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
          />
          <ConsumptionOptionsForm
            preset={preset}
            onPreset={applyPreset}
            startDate={startDate}
            endDate={endDate}
            rangeDays={rangeDays}
            onDateRange={(s, e) => {
              setPreset("custom");
              setStartDate(s);
              setEndDate(e);
            }}
            calculationMode={calculationMode}
            onCalculationMode={setCalculationMode}
            costPerUnit={costPerUnit}
            onCostPerUnit={setCostPerUnit}
            targetPerPeriod={targetPerPeriod}
            onTargetPerPeriod={setTargetPerPeriod}
            includePreviousPeriod={includePreviousPeriod}
            onIncludePreviousPeriod={setIncludePreviousPeriod}
            goodQualityOnly={goodQualityOnly}
            onGoodQualityOnly={setGoodQualityOnly}
            showShare={showShare}
            onShowShare={setShowShare}
            showLogs={showLogs}
            onShowLogs={setShowLogs}
            showBadQuality={showBadQuality}
            onShowBadQuality={setShowBadQuality}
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
