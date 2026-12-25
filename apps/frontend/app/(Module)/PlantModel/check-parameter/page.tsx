import PlantTab from "@/features/plant/common/components/plant/plant-tab";
import QualityCheckView from "@/features/plant/check-parameter/components/check-parameter-view";

export default function CheckParameterPage() {
  return (
    <div className="flex min-h-full min-w-0 flex-col gap-1 p-1 sm:p-2 lg:h-full lg:min-h-0 lg:overflow-hidden">
      <div className="shrink-0 max-w-fit">
        <PlantTab />
      </div>
      <QualityCheckView />
    </div>
  );
}
