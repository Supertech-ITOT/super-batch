import { ReportFilterRequest } from "../../types/report.types";
import { ConsumptionCalculationMode } from "../../types/consumption-report.types";
import type { PresetKey } from "../report-catalog/report-config-sections";

const KEYS = {
  reportFilter: "superbatch.report.batchFilter.v1",
  consumptionConfig: "superbatch.report.consumptionConfig.v1",
  onOffConfig: "superbatch.report.onOffConfig.v1",
} as const;

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function removeKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function parseStoredDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export interface StoredReportFilterState {
  filter: ReportFilterRequest;
  page: number;
}

export function loadReportFilterState(fallback: ReportFilterRequest): StoredReportFilterState {
  const stored = readJson<{ filter?: Record<string, unknown>; page?: number }>(KEYS.reportFilter);
  if (!stored?.filter) return { filter: fallback, page: 0 };

  const raw = stored.filter;
  return {
    filter: {
      ...fallback,
      ...(raw as Partial<ReportFilterRequest>),
      fromDate: parseStoredDate(raw.fromDate as string | null),
      toDate: parseStoredDate(raw.toDate as string | null),
    },
    page: typeof stored.page === "number" && stored.page >= 0 ? stored.page : 0,
  };
}

export function saveReportFilterState(filter: ReportFilterRequest, page: number): void {
  writeJson(KEYS.reportFilter, {
    filter: {
      ...filter,
      fromDate: filter.fromDate ? filter.fromDate.toISOString() : undefined,
      toDate: filter.toDate ? filter.toDate.toISOString() : undefined,
    },
    page,
  });
}

export function clearReportFilterState(): void {
  removeKey(KEYS.reportFilter);
}

export interface StoredConsumptionConfig {
  selectedTagIds: number[];
  preset: PresetKey;
  startDate: string;
  endDate: string;
  calculationMode: ConsumptionCalculationMode;
  costPerUnit: string;
  targetPerPeriod: string;
  includePreviousPeriod: boolean;
  goodQualityOnly: boolean;
  showShare: boolean;
  showLogs: boolean;
  showBadQuality: boolean;
  dayStartHour: number;
}

export function loadConsumptionConfig(): Partial<StoredConsumptionConfig> | null {
  return readJson<Partial<StoredConsumptionConfig>>(KEYS.consumptionConfig);
}

export function saveConsumptionConfig(config: StoredConsumptionConfig): void {
  writeJson(KEYS.consumptionConfig, config);
}

export interface StoredOnOffConfig {
  selectedTagIds: number[];
  preset: PresetKey;
  startDate: string;
  endDate: string;
  includePreviousPeriod: boolean;
  goodQualityOnly: boolean;
  showLogs: boolean;
  showBadQuality: boolean;
  showSessions: boolean;
  dayStartHour: number;
}

export function loadOnOffConfig(): Partial<StoredOnOffConfig> | null {
  return readJson<Partial<StoredOnOffConfig>>(KEYS.onOffConfig);
}

export function saveOnOffConfig(config: StoredOnOffConfig): void {
  writeJson(KEYS.onOffConfig, config);
}
