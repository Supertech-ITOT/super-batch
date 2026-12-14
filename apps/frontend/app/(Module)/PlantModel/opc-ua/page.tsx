import PlantTab from "@/features/plant/common/components/plant/plant-tab";
import OpcUAServerConfigView from "@/features/plant/opcua/components/opcua-view";

export default function OpcUa() {
  return (
    <div className="flex flex-col gap-1 p-1 sm:p-2 min-h-full">
      <div className="shrink-0 max-w-fit">
        <PlantTab />
      </div>
      <OpcUAServerConfigView />
    </div>
  );
}
