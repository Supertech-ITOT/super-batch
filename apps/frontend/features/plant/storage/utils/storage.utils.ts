import { format, parseISO } from "date-fns";
import { PartitionStorage } from "../types/storage.types";

export const RETENTION_OPTIONS = [
  { value: 3, label: "3 Months" },
  { value: 6, label: "6 Months" },
  { value: 12, label: "1 Year" },
  { value: 24, label: "2 Years" },
  { value: 36, label: "3 Years" },
];

export interface YearGroup {
  year: string;
  totalBytes: number;
  totalRows: number;
  hasInProgress: boolean;
  months: PartitionStorage[];
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
}

export function formatDateTime(value: string | null): string {
  if (!value) return "Not run yet";
  try {
    return format(parseISO(value), "dd MMM yyyy, hh:mm a");
  } catch {
    return value;
  }
}

export function groupPartitionsByYear(partitions: PartitionStorage[]): YearGroup[] {
  const grouped = new Map<string, PartitionStorage[]>();
  for (const p of partitions) {
    const year = p.periodStart.slice(0, 4);
    const list = grouped.get(year) ?? [];
    list.push(p);
    grouped.set(year, list);
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, months]) => ({
      year,
      months,
      totalBytes: months.reduce((sum, m) => sum + m.sizeBytes, 0),
      totalRows: months.reduce((sum, m) => sum + m.estimatedRows, 0),
      hasInProgress: months.some((m) => m.inProgress),
    }));
}
