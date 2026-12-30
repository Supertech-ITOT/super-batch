import { useGetSummaryByRecipeId } from "../hooks/use-recipe-sop";
import { minutesToADuration } from "@/common/utils/duration.util";
import { ClipboardList, Clock3, Package } from "lucide-react";
import { AnimatedCounter } from "@/common/components/animated-counter";
import DonutChart from "@/common/components/chart/donut-chart";
import { useMemo } from "react";

export default function RecipeSOPSummary({ recipeId }: { recipeId: number }) {
  const { data, isLoading } = useGetSummaryByRecipeId(recipeId);
  const materialChartData = useMemo(
    () =>
      data?.materials.map((material) => ({
        label: material.name,
        value: material.stdQty,
      })),
    [data?.materials],
  );

  const summaryItems = [
    {
      label: "Total Steps",
      value: data?.totalSteps ?? 0,
      icon: ClipboardList,
      iconClass: "text-blue-600 dark:text-blue-400",
      bgClass: "bg-blue-100 dark:bg-blue-950/40",
    },
    {
      label: "Total Duration",
      value: minutesToADuration(data?.totalDuration ?? "00H:00S"),
      icon: Clock3,
      iconClass: "text-primary",
      bgClass: "bg-primary/10",
    },
    {
      label: "Total Materials",
      value: data?.totalMaterials ?? 0,
      icon: Package,
      iconClass: "text-violet-600 dark:text-violet-400",
      bgClass: "bg-violet-100 dark:bg-violet-950/40",
    },
  ];

  if (isLoading || !data) return null;

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(260px,1fr)_minmax(0,2fr)]">
      {/* KPI Summary Card */}
      <div className="flex flex-col overflow-hidden rounded-2xl border bg-card/60 shadow-xs">
        <div className="shrink-0 border-b px-4 py-2.5">
          <h2 className="text-sm font-semibold text-primary sm:text-base">Recipe Summary</h2>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-1">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 rounded-xl border bg-background/80 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className={`shrink-0 rounded-lg p-2 ${item.bgClass}`}>
                    <Icon className={`h-4 w-4 ${item.iconClass}`} />
                  </div>
                  <span className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
                    {item.label}
                  </span>
                </div>
                <span className="shrink-0 text-lg font-bold tabular-nums sm:text-xl">
                  {typeof item.value === "number" ? <AnimatedCounter value={item.value} /> : item.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Material Composition Donut Chart */}
      <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card/60 shadow-xs">
        <DonutChart
          targetSize={data.batchSize}
          quantityType={data.recipeQuantityType ?? "KG"}
          data={materialChartData ?? []}
        />
      </div>
    </div>
  );
}
