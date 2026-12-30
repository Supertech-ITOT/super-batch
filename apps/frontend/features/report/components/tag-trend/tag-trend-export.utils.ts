import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { TagLogEntry } from "../../types/tag-trend.types";
import { triggerBlobDownload } from "../common/blob-download.utils";

export function formatTrendTimestamp(value: string): string {
  try {
    return format(parseISO(value), "dd MMM yyyy, hh:mm:ss a");
  } catch {
    return value;
  }
}

export function formatShortTime(value: string): string {
  try {
    return format(parseISO(value), "HH:mm:ss");
  } catch {
    return value;
  }
}

export function exportTagTrendCsv(logs: TagLogEntry[], startDate: string, endDate: string) {
  const badCount = logs.filter((l) => (l.quality ?? "").toUpperCase() === "BAD").length;
  const lines: string[] = [
    "TAG TREND & TELEMETRY REPORT",
    `From,"${formatTrendTimestamp(startDate)}",To,"${formatTrendTimestamp(endDate)}"`,
    `Total Logs,${logs.length},Bad Quality,${badCount}`,
    "",
    "Tag,Value,Quality,Timestamp",
    ...logs.map((l) =>
      [
        `"${l.tagName.replace(/"/g, '""')}"`,
        `"${String(l.value ?? "").replace(/"/g, '""')}"`,
        l.quality ?? "UNKNOWN",
        `"${formatTrendTimestamp(l.timestamp)}"`,
      ].join(","),
    ),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const stamp = (v: string) => v.replace(/[T:]/g, "-").slice(0, 16);
  triggerBlobDownload(blob, `tag-trend-${stamp(startDate)}-to-${stamp(endDate)}.csv`);
  toast.success("Tag trend CSV exported successfully");
}
