import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ConsumptionReportView from "@/features/report/components/consumption-report/consumption-report-view";

export default function ConsumptionReportPage() {
  return (
    <div className="flex flex-col h-full min-h-0 flex-1 overflow-hidden">
      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading consumption report...
          </div>
        }
      >
        <ConsumptionReportView />
      </Suspense>
    </div>
  );
}
