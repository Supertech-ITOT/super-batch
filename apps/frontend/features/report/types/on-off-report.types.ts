import { ConsumptionGranularity } from "./consumption-report.types";

export interface OnOffReportRequest {
  tagIds: number[];
  startDate: string;
  endDate: string;
  granularity: ConsumptionGranularity;
  includePreviousPeriod?: boolean;
  goodQualityOnly?: boolean;
  dayStartHour?: number;
}

export interface OnOffSummary {
  totalRunSeconds: number;
  totalRunHours: number;
  totalOffSeconds: number;
  utilizationPercent: number;
  previousTotalRunSeconds: number | null;
  changePercent: number | null;
  totalStartCount: number;
  averageSessionSeconds: number;
  longestSessionSeconds: number;
  peakBucketSeconds: number;
  peakLabel: string;
  peakTagName: string | null;
  totalDataPoints: number;
  badQualityCount: number;
  skippedInvalidCount: number;
  periodCount: number;
}

export interface OnOffBucket {
  key: string;
  label: string;
  startDate: string;
  endDate: string;
  runSeconds: number;
  runHours: number;
  offSeconds: number;
  utilizationPercent: number;
  previousRunSeconds: number | null;
  changePercent: number | null;
  startCount: number;
  dataPoints: number;
  badQualityCount: number;
}

export interface TagOnOffSeries {
  tagId: number;
  name: string;
  tagName: string;
  dataType: string;
  controlModuleName: string | null;
  totalRunSeconds: number;
  totalRunHours: number;
  totalOffSeconds: number;
  utilizationPercent: number;
  previousTotalRunSeconds: number | null;
  changePercent: number | null;
  sharePercent: number;
  startCount: number;
  averageSessionSeconds: number;
  longestSessionSeconds: number;
  currentlyOn: boolean;
  dataPoints: number;
  badQualityCount: number;
  buckets: OnOffBucket[];
}

export interface OnOffPeriodRow {
  key: string;
  label: string;
  startDate: string;
  endDate: string;
  totalRunSeconds: number;
  totalRunHours: number;
  previousTotalRunSeconds: number | null;
  changePercent: number | null;
  startCount: number;
  dataPoints: number;
  badQualityCount: number;
  tagRunHours: Record<string, number>;
}

export interface OnOffSession {
  tagId: number;
  name: string;
  tagName: string;
  startTime: string;
  endTime: string;
  durationSeconds: number;
  durationHours: number;
  running: boolean;
}

export interface OnOffReportResponse {
  startDate: string;
  endDate: string;
  totalDays: number;
  previousPeriodStart: string | null;
  previousPeriodEnd: string | null;
  granularity: ConsumptionGranularity;
  goodQualityOnly: boolean;
  dayStartHour: number;
  summary: OnOffSummary;
  tags: TagOnOffSeries[];
  rows: OnOffPeriodRow[];
  sessions: OnOffSession[];
}

export interface OnOffSampleSeedRequest {
  tagIds: number[];
  days?: number;
  cyclesPerDay?: number;
  replaceExisting?: boolean;
}
