import { Badge } from "@/common/components/ui/badge";
import { ConsumptionReportResponse } from "../../types/consumption-report.types";
import { fmtNum } from "./consumption-export.utils";

export default function ConsumptionTagCards({ report }: { report: ConsumptionReportResponse }) {
  const unitSuffix = report.unit ? ` ${report.unit}` : "";
  if (!report.tags.length) return null;

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {report.tags.map((tag) => (
        <div key={tag.tagId} className="shrink-0 w-72 sm:w-80 rounded-2xl border bg-card p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{tag.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">
                {tag.tagName}
                {tag.controlModuleName ? ` • ${tag.controlModuleName}` : ""}
              </p>
            </div>
            <Badge variant="outline" className="text-[10px] shrink-0">{fmtNum(tag.sharePercent, 1)}% share</Badge>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
            <div>
              <p className="text-muted-foreground text-[10px]">Total</p>
              <p className="font-semibold">{fmtNum(tag.totalConsumption)}{unitSuffix}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px]">Average</p>
              <p className="font-semibold">{fmtNum(tag.averagePerPeriod)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px]">Peak</p>
              <p className="font-semibold">{fmtNum(tag.peakValue)}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
