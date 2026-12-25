import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import OnOffReportView from "@/features/report/components/on-off-report/on-off-report-view";

export default function OnOffReportPage() {
  return (
    <div className="flex flex-col h-full min-h-0 flex-1 overflow-hidden">
      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading ON-OFF report...
          </div>
        }
      >
        <OnOffReportView />
      </Suspense>
    </div>
  );
}
