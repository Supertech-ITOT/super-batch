import { DataTable } from "@/common/components/data-table/data-table";
import { Skeleton } from "@/common/components/ui/skeleton";
import { useGetAllStepInfo } from "../hook/use-batch";
import batchStepsColumn from "./batch-steps-column";
import { BatchSOPStatus } from "../types/batch.types";

type Prop = {
  id: number;
};
export default function BatchStepsTable({ id }: Prop) {
  const { data, isLoading, isError } = useGetAllStepInfo(id);

  if (isLoading) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-2 rounded-2xl border bg-card/60 p-4 shadow-sm backdrop-blur-xl">
        <Skeleton className="h-9 w-full rounded-lg" />
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center rounded-2xl border bg-card/60 p-4 text-xs text-destructive shadow-sm backdrop-blur-xl">
        Failed to load batch steps.
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col rounded-2xl border bg-card/60 p-4 shadow-sm backdrop-blur-xl space-y-2 overflow-y-auto">
      <DataTable
        columns={batchStepsColumn}
        data={data?.steps ?? []}
        rowClassName="h-15"
        isRowSelected={(r) => r.status === BatchSOPStatus.IN_PROGRESS}
        compact
      />
    </div>
  );
}
