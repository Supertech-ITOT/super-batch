"use client";

import { useMemo } from "react";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import ReportTrendChart from "../../common/report-trend-chart";
import { formatDuration } from "../export/on-off-format.utils";

export default function OnOffChart({ report }: { report: OnOffReportResponse }) {
  const series = useMemo(
    () => report.tags.map((t) => ({ key: t.tagName, name: t.tagName })),
    [report.tags],
  );

  const data = useMemo(
    () =>
      report.rows.map((row) => ({
        label: row.label,
        totalRunHours: row.totalRunHours,
        previousTotalRunHours:
          row.previousTotalRunSeconds !== null ? Number((row.previousTotalRunSeconds / 3600).toFixed(2)) : null,
        ...row.tagRunHours,
      })),
    [report.rows],
  );

  const subtitle = "Daily runtime breakdown";

  return (
    <ReportTrendChart
      title="Runtime Trend"
      subtitle={subtitle}
      series={series}
      data={data}
      previousDataKey="previousTotalRunHours"
      hasPrevious={report.summary.previousTotalRunSeconds !== null}
      yTickFormatter={(v) => `${v}h`}
      formatValue={(val) => formatDuration(Math.round(val * 3600))}
    />
  );
}
