"use client";

import { useMemo } from "react";
import { DataTable } from "@/common/components/data-table/data-table";
import { Badge } from "@/common/components/ui/badge";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import {
  type ConsumptionBreakdownRow,
  type ConsumptionColumnOptions,
  getConsumptionBreakdownColumns,
} from "./consumption-breakdown-columns";

export default function ConsumptionBreakdownTable({
  report,
  options,
}: {
  report: ConsumptionReportResponse;
  options?: ConsumptionColumnOptions;
}) {
  const columns = useMemo(() => getConsumptionBreakdownColumns(report, options), [report, options]);

  const data = useMemo<ConsumptionBreakdownRow[]>(() => {
    const singleBuckets = report.tags.length === 1 ? report.tags[0].buckets : null;
    return report.rows.map((row, idx) => ({
      ...row,
      openingValue: singleBuckets ? singleBuckets[idx]?.openingValue : null,
      closingValue: singleBuckets ? singleBuckets[idx]?.closingValue : null,
    }));
  }, [report]);

  return (
    <div className="rounded-2xl border bg-card overflow-hidden flex flex-col lg:flex-1 lg:min-h-0">
      <div className="border-b px-4 py-3 flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-sm font-semibold">Period Breakdown</h3>
          <p className="text-xs text-muted-foreground">
            Opening/closing readings, consumption, share %, and period comparisons.
          </p>
        </div>
        <Badge variant="secondary" className="text-xs">{report.rows.length} rows</Badge>
      </div>
      <DataTable
        columns={columns}
        data={data}
        compact
        pageSize={12}
        showEmptyRows={false}
        className="flex-1 min-h-0"
        tableClassName="min-h-0"
        rowClassName="h-9"
      />
    </div>
  );
}
