import PlantTab from "@/features/plant/common/components/plant/plant-tab";
import MaterialView from "@/features/plant/material/components/material-view";

export default function MaterialsPage() {
    return (
        <div className="flex min-h-full min-w-0 flex-col gap-1 p-1 sm:p-2 lg:h-full lg:min-h-0 lg:overflow-hidden">
            <div className="shrink-0 max-w-full lg:max-w-fit">
                <PlantTab />
            </div>
            <MaterialView />
        </div>
    );
}