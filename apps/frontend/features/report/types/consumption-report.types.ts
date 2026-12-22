export enum ConsumptionCalculationMode {
  TOTALIZER = "TOTALIZER",
  DELTA = "DELTA",
}

export enum ConsumptionGranularity {
  HOURLY = "HOURLY",
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  MONTHLY = "MONTHLY",
}

export interface ConsumptionReportRequest {
  tagIds: number[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  granularity: ConsumptionGranularity;
  calculationMode: ConsumptionCalculationMode;
  unit?: string;
  costPerUnit?: number;
  targetPerPeriod?: number;
  includePreviousPeriod?: boolean;
  goodQualityOnly?: boolean;
  dayStartHour?: number;
}

export interface ConsumptionSummary {
  totalConsumption: number;
  previousTotalConsumption: number | null;
  changePercent: number | null;
  averagePerPeriod: number;
  peakValue: number;
  peakLabel: string;
  peakTagName: string | null;
  minValue: number;
  minLabel: string;
  totalCost: number | null;
  totalDataPoints: number;
  badQualityCount: number;
  skippedNonNumericCount: number;
  targetExceededCount: number;
  periodCount: number;
}

export interface ConsumptionBucket {
  key: string;
  label: string;
  startDate: string;
  endDate: string;
  openingValue: number | null;
  closingValue: number | null;
  consumption: number;
  previousConsumption: number | null;
  changePercent: number | null;
  sharePercent: number;
  varianceFromAverage: number;
  cost: number | null;
  dataPoints: number;
  badQualityCount: number;
  targetExceeded: boolean;
}

export interface TagConsumptionSeries {
  tagId: number;
  name: string;
  tagName: string;
  dataType: string;
  controlModuleName: string | null;
  totalConsumption: number;
  previousTotalConsumption: number | null;
  changePercent: number | null;
  averagePerPeriod: number;
  peakValue: number;
  peakLabel: string;
  minValue: number;
  minLabel: string;
  sharePercent: number;
  totalCost: number | null;
  dataPoints: number;
  badQualityCount: number;
  buckets: ConsumptionBucket[];
}

export interface ConsumptionPeriodRow {
  key: string;
  label: string;
  startDate: string;
  endDate: string;
  totalConsumption: number;
  previousTotalConsumption: number | null;
  changePercent: number | null;
  sharePercent: number;
  cost: number | null;
  dataPoints: number;
  badQualityCount: number;
  targetExceeded: boolean;
  tagValues: Record<string, number>;
}

export interface ConsumptionReportResponse {
  startDate: string;
  endDate: string;
  totalDays: number;
  previousPeriodStart: string | null;
  previousPeriodEnd: string | null;
  granularity: ConsumptionGranularity;
  calculationMode: ConsumptionCalculationMode;
  unit: string | null;
  costPerUnit: number | null;
  targetPerPeriod: number | null;
  goodQualityOnly: boolean;
  dayStartHour: number;
  summary: ConsumptionSummary;
  tags: TagConsumptionSeries[];
  rows: ConsumptionPeriodRow[];
}

export interface ConsumptionSampleSeedRequest {
  tagIds: number[];
  days?: number;
  calculationMode?: ConsumptionCalculationMode;
  readingsPerDay?: number;
  replaceExisting?: boolean;
}

export interface ConsumptionSampleSeedResponse {
  tagsSeeded: number;
  logsCreated: number;
  rangeStart: string;
  rangeEnd: string;
}
