import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { triggerBlobDownload } from "../../common/report-pdf.utils";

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
  lines.push("ON-OFF RUNTIME REPORT SUMMARY");
  lines.push(["From", `"${formatDateTime(report.startDate)}"`, "To", `"${formatDateTime(report.endDate)}"`].join(","));
  lines.push(["Granularity", report.granularity, "Tags", String(report.tags.length)].join(","));
  lines.push(
    [
      "Total Runtime",
      `"${formatDuration(report.summary.totalRunSeconds)}"`,
      "Total Hours",
      report.summary.totalRunHours.toFixed(2),
    ].join(","),
  );
  lines.push(
    [
      "Utilization %",
      `${report.summary.utilizationPercent.toFixed(2)}%`,
      "Start Cycles",
      String(report.summary.totalStartCount),
    ].join(","),
  );
  lines.push(["Total Logs", String(report.summary.totalDataPoints), "Bad Quality", String(report.summary.badQualityCount)].join(","));
  lines.push("");

  lines.push("PERIOD BREAKDOWN");
  lines.push(
    ["Period", ...report.tags.map((t) => `"${t.tagName} (hrs)"`), "Total Runtime", "Starts", "Logs", "Bad Quality"].join(","),
  );
  for (const row of report.rows) {
    lines.push(
      [
        `"${row.label}"`,
        ...report.tags.map((t) => (row.tagRunHours[t.tagName] ?? 0).toFixed(2)),
        `"${formatDuration(row.totalRunSeconds)}"`,
        String(row.startCount),
        String(row.dataPoints),
        String(row.badQualityCount),
      ].join(","),
    );
  }
  lines.push("");

  lines.push("ON-OFF SESSIONS");
  lines.push(["Tag", "Description", "Start Time", "End Time", "Duration (s)", "Duration", "Status"].join(","));

  for (const session of report.sessions) {
    lines.push(
      [
        `"${session.tagName.replace(/"/g, '""')}"`,
        `"${session.description.replace(/"/g, '""')}"`,
        `"${formatDateTime(session.startTime)}"`,
        `"${formatDateTime(session.endTime)}"`,
        String(session.durationSeconds),
        `"${formatDuration(session.durationSeconds)}"`,
        session.statusText || (session.running ? "RUNNING" : "COMPLETED"),
      ].join(","),
    );
  }

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const safeName = (value: string) => value.replace(/[T:]/g, "-").slice(0, 16);
  triggerBlobDownload(blob, `on-off-report-${safeName(report.startDate)}-to-${safeName(report.endDate)}.csv`);
  toast.success("CSV exported successfully");
}
