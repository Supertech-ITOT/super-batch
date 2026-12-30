import { toast } from "sonner";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { triggerBlobDownload } from "../../common/report-pdf.utils";
import { csvCell, formatReportDateTime, formatReportFileDate } from "../../common/report-format.utils";

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

export const formatDateTime = (value: string): string => formatReportDateTime(value, true);

export function exportOnOffCsv(
  report: OnOffReportResponse,
  options?: { showLogs?: boolean; showBadQuality?: boolean; showSessions?: boolean },
) {
  const showLogs = options?.showLogs !== false;
  const showBadQuality = options?.showBadQuality !== false;
  const showSessions = options?.showSessions !== false;

  const lines: string[] = [];
  lines.push("ON-OFF RUNTIME REPORT SUMMARY");
  lines.push(["From", csvCell(formatDateTime(report.startDate)), "To", csvCell(formatDateTime(report.endDate))].join(","));
  lines.push(["Tags", String(report.tags.length), "Days", String(report.totalDays)].join(","));
  lines.push(["Total Runtime", csvCell(formatDuration(report.summary.totalRunSeconds)), "Total Hours", report.summary.totalRunHours.toFixed(2)].join(","));
  lines.push(["Utilization %", `${report.summary.utilizationPercent.toFixed(2)}%`, "Start Cycles", String(report.summary.totalStartCount)].join(","));

  const summaryStats: string[] = [];
  if (showLogs) summaryStats.push("Total Logs", String(report.summary.totalDataPoints));
  if (showBadQuality) summaryStats.push("Bad Quality", String(report.summary.badQualityCount));
  if (summaryStats.length) lines.push(summaryStats.join(","));
  lines.push("");

  lines.push("PERIOD BREAKDOWN");
  lines.push([
    "Period",
    ...report.tags.map((t) => csvCell(`${t.tagName} (hrs)`)),
    "Total Runtime",
    "Starts",
    ...(showLogs ? ["Logs"] : []),
    ...(showBadQuality ? ["Bad Quality"] : []),
  ].join(","));

  for (const row of report.rows) {
    lines.push([
      csvCell(row.label),
      ...report.tags.map((t) => (row.tagRunHours[t.tagName] ?? 0).toFixed(2)),
      csvCell(formatDuration(row.totalRunSeconds)),
      String(row.startCount),
      ...(showLogs ? [String(row.dataPoints)] : []),
      ...(showBadQuality ? [String(row.badQualityCount)] : []),
    ].join(","));
  }

  if (showSessions && report.sessions.length > 0) {
    lines.push("");
    lines.push("ON-OFF SESSIONS");
    lines.push(["Tag", "Start Time (ON / 1)", "End Time (OFF / 0)", "Duration", "Status"].join(","));

    for (const session of report.sessions) {
      lines.push([
        csvCell(session.tagName),
        csvCell(formatDateTime(session.startTime)),
        csvCell(formatDateTime(session.endTime)),
        csvCell(formatDuration(session.durationSeconds)),
        session.statusText || (session.running ? "RUNNING" : "COMPLETED"),
      ].join(","));
    }
  }

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(
    blob,
    `on-off-report-${formatReportFileDate(report.startDate)}-to-${formatReportFileDate(report.endDate)}.csv`,
  );
  toast.success("CSV exported successfully");
}
