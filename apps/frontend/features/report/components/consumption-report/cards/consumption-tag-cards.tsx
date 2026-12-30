"use client";

import { Badge } from "@/common/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem } from "@/common/components/ui/carousel";
import { ConsumptionReportResponse } from "../../../types/consumption-report.types";
import { fmtNum } from "../export/consumption-export.utils";

export default function ConsumptionTagCards({
  report,
  showShare = true,
}: {
  report: ConsumptionReportResponse;
  showShare?: boolean;
}) {
  const unitSuffix = report.unit ? ` ${report.unit}` : "";
  if (!report.tags.length) return null;

  return (
    <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
      <CarouselContent className="-ml-3">
        {report.tags.map((tag) => (
          <CarouselItem key={tag.tagId} className="pl-3 basis-full sm:basis-1/2 lg:basis-1/3">
            <div className="h-full rounded-2xl border bg-card p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{tag.tagName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {tag.description}
                    {tag.controlModuleName ? ` • ${tag.controlModuleName}` : ""}
                  </p>
                </div>
                {showShare && (
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {fmtNum(tag.sharePercent, 1)}% share
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <div>
                  <p className="text-muted-foreground text-[10px]">Total</p>
                  <p className="font-semibold">
                    {fmtNum(tag.totalConsumption)}
                    {unitSuffix}
                  </p>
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
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
