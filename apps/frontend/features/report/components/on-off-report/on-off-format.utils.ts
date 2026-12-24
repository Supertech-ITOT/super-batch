import { format, parseISO } from "date-fns";
import { OnOffReportResponse } from "../../types/on-off-report.types";

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }
  return `${seconds}s`;
}

export function formatDateTime(value: string): string {
  try {
    return format(parseISO(value), "dd MMM yyyy, hh:mm:ss a");
  } catch {
    return value;
  }
}

export function exportOnOffCsv(report: OnOffReportResponse) {
  const lines: string[] = [];
  lines.push(["Tag", "Tag Name", "Start Time", "End Time", "Duration (s)", "Duration", "Status"].join(","));

  for (const session of report.sessions) {
    lines.push(
      [
        `"${session.name.replace(/"/g, '""')}"`,
        `"${session.tagName.replace(/"/g, '""')}"`,
        `"${formatDateTime(session.startTime)}"`,
        `"${formatDateTime(session.endTime)}"`,
        String(session.durationSeconds),
        `"${formatDuration(session.durationSeconds)}"`,
        session.running ? "RUNNING" : "COMPLETED",
      ].join(","),
    );
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const safeName = (value: string) => value.replace(/[T:]/g, "-").slice(0, 16);
  const link = document.createElement("a");
  link.href = url;
  link.download = `on-off-report-${safeName(report.startDate)}-to-${safeName(report.endDate)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
