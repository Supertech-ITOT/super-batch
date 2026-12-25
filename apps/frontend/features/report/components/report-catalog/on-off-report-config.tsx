"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";
import { ArrowLeft, Power } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { useGetTags } from "@/features/plant/tag/hooks/use-tag";
import { TagDataType } from "@/features/plant/tag/types/tag.types";
import { showApiError } from "@/common/lib/show-api-error";
import { useSeedOnOffSampleTagLogs } from "../../hooks/use-on-off-report";
import { ConsumptionGranularity } from "../../types/consumption-report.types";
import TagMultiSelect from "./tag-multi-select";
import OnOffOptionsForm, { type PresetKey } from "./on-off-options-form";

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
const ON_OFF_ALLOWED_TYPES = [TagDataType.BOOLEAN];

export default function OnOffReportConfig({ onBack, onClose }: Props) {
  const router = useRouter();
  const { data: tags = [], isLoading: tagsLoading } = useGetTags();
  const seedMutation = useSeedOnOffSampleTagLogs();
  const today = useMemo(() => new Date(), []);

  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [preset, setPreset] = useState<PresetKey>("7d");
  const [startDate, setStartDate] = useState(toStartOfDayInput(subDays(today, 6)));
  const [endDate, setEndDate] = useState(toEndOfDayInput(today));
  const [granularity, setGranularity] = useState(ConsumptionGranularity.DAILY);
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
    if (next === "30d" && granularity === ConsumptionGranularity.HOURLY) {
      setGranularity(ConsumptionGranularity.WEEKLY);
    }
  };

  const handleSeedSample = async () => {
    if (!selectedTagIds.length) return toast.info("Select at least one BOOLEAN tag first.");
    try {
      const res = await seedMutation.mutateAsync({
        tagIds: selectedTagIds,
        days: 30,
        cyclesPerDay: 3,
        replaceExisting: true,
      });
      toast.success("Sample ON-OFF TagLog data ready", {
        description: `Created ${res.data.logsCreated.toLocaleString()} readings across ${res.data.tagsSeeded} tag(s).`,
      });
    } catch (err) {
      showApiError(err);
    }
  };

  const handleGenerate = () => {
    if (!selectedTagIds.length) return toast.error("Please select at least one BOOLEAN tag.");
    if (!startDate || !endDate || endDate < startDate) return toast.error("Please choose a valid date range.");
    const params = new URLSearchParams({
      tagIds: selectedTagIds.join(","),
      startDate: normalizeToDateTime(startDate, false),
      endDate: normalizeToDateTime(endDate, true),
      granularity: granularity === ConsumptionGranularity.HOURLY && rangeDays > 7 ? ConsumptionGranularity.DAILY : granularity,
      compare: includePreviousPeriod ? "1" : "0",
      goodOnly: goodQualityOnly ? "1" : "0",
      dayStartHour: String(dayStartHour),
    });
    onClose();
    router.push(`/Report/OnOff?${params.toString()}`);
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-3 border-b px-5 py-4 pr-12 shrink-0">
        <Button variant="ghost" size="icon" onClick={onBack} className="size-8 shrink-0">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-semibold truncate">Configure ON-OFF Runtime Report</h2>
            <Badge variant="secondary" className="text-[10px]">
              1 / 0 Duration
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            Pick BOOLEAN tags, date range, and breakdown interval (7-7 weekly, daily, or monthly).
          </p>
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
            allowedTypes={ON_OFF_ALLOWED_TYPES}
            disallowedHint="Only BOOLEAN allowed"
            onSeedSample={handleSeedSample}
            isSeeding={seedMutation.isPending}
          />
          <OnOffOptionsForm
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
            dayStartHour={dayStartHour}
            onDayStartHour={setDayStartHour}
            includePreviousPeriod={includePreviousPeriod}
            onIncludePreviousPeriod={setIncludePreviousPeriod}
            goodQualityOnly={goodQualityOnly}
            onGoodQualityOnly={setGoodQualityOnly}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t px-5 py-3.5 bg-muted/20 shrink-0">
        <Button variant="outline" onClick={onBack}>
          Back to Reports
        </Button>
        <Button onClick={handleGenerate} disabled={!selectedTagIds.length} className="gap-2 text-white">
          <Power className="size-4" /> Generate ON-OFF Report
        </Button>
      </div>
    </div>
  );
}
