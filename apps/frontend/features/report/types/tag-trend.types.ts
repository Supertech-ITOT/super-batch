export interface TagLogEntry {
  id: number;
  tagId: number;
  tagName: string;
  value: string;
  quality: string | null;
  timestamp: string;
}

export interface TagTrendQuery {
  tagIds: number[];
  startDate?: string;
  endDate?: string;
  durationMinutes?: number;
  goodQualityOnly: boolean;
}
