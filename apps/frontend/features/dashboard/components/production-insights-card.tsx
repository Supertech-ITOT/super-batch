"use client";

import { InsightCard } from "@/common/components/insight-card";
import { Skeleton } from "@/common/components/ui/skeleton";
import { InsightPeriod } from "../type/dashboard.types";
import { useGetProductionInsights } from "../hook/use-dashboard";
import { mapProductionInsights } from "../constants/insights";

type prop = {
  period: InsightPeriod;
};
export default function ProductionInsightsCard({ period }: prop) {
  const { data, isLoading, isError } = useGetProductionInsights(period);
  const productionInsights = data ? mapProductionInsights(data) : [];
  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border bg-card/60 p-4 shadow-sm backdrop-blur-xl">
      <h2 className="mb-2 shrink-0 text-sm font-semibold text-primary sm:text-base">Production Insights</h2>

      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
        {isLoading &&
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col justify-between gap-2 rounded-xl border bg-card p-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="size-7 rounded-lg" />
              </div>
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}

        {isError && (
          <div className="col-span-full flex items-center justify-center">
            <span className="text-sm text-destructive">Failed to load production insights.</span>
          </div>
        )}

        {!isLoading && !isError && productionInsights.map((insight) => <InsightCard key={insight.title} {...insight} />)}
      </div>
    </section>
  );
}
