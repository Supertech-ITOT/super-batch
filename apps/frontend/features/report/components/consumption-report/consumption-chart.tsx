"use client";

import { useMemo } from "react";
import { ConsumptionReportResponse } from "../../types/consumption-report.types";
import ReportTrendChart from "../common/report-trend-chart";

export default function ConsumptionChart({ report }: { report: ConsumptionReportResponse }) {
  const unit = report.unit ?? "";

  const series = useMemo(
    () => report.tags.map((t) => ({ key: t.tagName, name: t.name })),
    [report.tags],
  );

  const data = useMemo(
    () =>
      report.rows.map((row) => ({
        label: row.label,
        totalConsumption: row.totalConsumption,
        previousTotalConsumption: row.previousTotalConsumption,
        ...row.tagValues,
      })),
    [report.rows],
  );

  const subtitle =
    report.granularity === "WEEKLY"
      ? `7-day rolling weekly buckets${unit ? ` (${unit})` : ""}`
      : `${report.granularity.charAt(0) + report.granularity.slice(1).toLowerCase()} breakdown${unit ? ` (${unit})` : ""}`;

  return (
    <ReportTrendChart
      title="Consumption Trend"
      subtitle={subtitle}
      series={series}
      data={data}
      previousDataKey="previousTotalConsumption"
      hasPrevious={report.summary.previousTotalConsumption !== null}
      targetValue={report.targetPerPeriod}
      targetLabel={report.targetPerPeriod !== null ? `Target ${report.targetPerPeriod}${unit ? ` ${unit}` : ""}` : undefined}
      formatValue={(val) => (unit ? `${val.toFixed(2)} ${unit}` : val.toFixed(2))}
    />
  );
}
