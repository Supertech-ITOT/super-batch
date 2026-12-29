"use client";

import { Badge } from "@/common/components/ui/badge";
import { Carousel, CarouselContent, CarouselItem } from "@/common/components/ui/carousel";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { formatDuration } from "../export/on-off-format.utils";

export default function OnOffTagCards({ report }: { report: OnOffReportResponse }) {
  if (!report.tags.length) return null;

  return (
    <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
      <CarouselContent className="-ml-3">
        {report.tags.map((tag) => (
          <CarouselItem key={tag.tagId} className="pl-3 basis-full sm:basis-1/2 lg:basis-1/3">
            <div className="h-full rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm truncate">{tag.tagName}</h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {tag.description}
                    {tag.controlModuleName ? ` • ${tag.controlModuleName}` : ""}
                  </p>
                </div>
                <Badge className={tag.currentlyOn ? "bg-emerald-600 text-white" : "bg-muted text-muted-foreground"}>
                  {tag.currentlyOn ? "ON" : "OFF"}
                </Badge>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.min(100, tag.utilizationPercent)}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Runtime</p>
                  <p className="font-semibold">{formatDuration(tag.totalRunSeconds)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Starts</p>
                  <p className="font-semibold">{tag.startCount}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Utilization</p>
                  <p className="font-semibold">{tag.utilizationPercent.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
