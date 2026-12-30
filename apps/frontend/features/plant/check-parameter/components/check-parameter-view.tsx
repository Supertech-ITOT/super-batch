"use client";

import { useState } from "react";
import { useGetCheckParameters } from "../hooks/use-qualityCheck";
import FeedbackState from "@/common/components/feedback-state";
import { ClipboardCheckIcon, PencilLine, Plus, Trash2 } from "lucide-react";
import { Separator } from "@/common/components/ui/separator";
import { DataTable } from "@/common/components/data-table/data-table";
import { columns } from "./columns";
import DataTableSearch from "@/common/components/data-table/data-table-search";
import { Button } from "@/common/components/ui/button";
import QualityCheckSkeleton from "./check-parameter-skeleton";
import CreateCheckParameterDialog from "./create-check-parameter-dialog";
import UpdateCheckParameterDialog from "./update-check-parameter-dialog";
import DeleteCheckParameterDialog from "./delete-check-parameter-dialog";

type CheckParameterAction = "create" | "edit" | "delete";
export type CheckParameterDialogState = {
  open: boolean;
  action: CheckParameterAction | null;
  id: number | null;
};
export default function CheckParameterView() {
  const [dialog, setDialog] = useState<CheckParameterDialogState>({ open: false, action: null, id: null });
  const { data: checkParameters, isLoading: checkParametersLoading, isError: checkParametersIsError } = useGetCheckParameters();
  const loading = checkParametersLoading;
  const error = checkParametersIsError;
  const closeDialog = () => setDialog({ open: false, action: null, id: null });

  if (loading) {
    return <QualityCheckSkeleton />;
  }

  if (error) {
    return <FeedbackState variant="error" />;
  }

  if (!checkParameters) {
    return <FeedbackState variant="empty" />;
  }
  return (
    <div className="flex flex-1 min-w-0 flex-col rounded-2xl border bg-card p-2 shadow sm:p-4 lg:min-h-0 lg:overflow-hidden">
      <div className="flex shrink-0 justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border shadow sm:size-28">
            <ClipboardCheckIcon className="size-8 text-primary sm:size-16" />
          </div>
          <div className="flex min-w-0 flex-col">
            <h1 className="font-bold text-lg uppercase tracking-wider text-primary sm:text-xl">Check Parameter</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">Manage quality check parameters associated with finished products.</p>
          </div>
        </div>
      </div>
      <Separator className="my-2 shrink-0" />
      <div className="min-w-0 flex-1 lg:min-h-0">
        <DataTable
          columns={columns}
          data={checkParameters ?? []}
          pageSize={12}
          toolbar={(table) => (
            <div className="flex items-center gap-2">
              <DataTableSearch table={table} column="name" placeholder="Search parameters..." />
              <Button className="ml-auto text-white h-8 sm:h-10" onClick={() => setDialog({ open: true, action: "create", id: null })}>
                <Plus className="mr-2 h-4 w-4" />
                Add Parameters
              </Button>
            </div>
          )}
          contextMenu={{
            label: "Actions",
            items: [
              {
                label: "Edit",
                icon: PencilLine,
                onClick: (row) => setDialog({ action: "edit", id: row.id, open: true }),
              },
              {
                label: "Delete",
                icon: Trash2,
                onClick: (row) => setDialog({ action: "delete", id: row.id, open: true }),
                variant: "destructive",
              },
            ],
          }}
        />
      </div>
      {dialog.action === "create" && <CreateCheckParameterDialog open onClose={closeDialog} />}
      {dialog.action === "edit" && dialog.id !== null && (
        <UpdateCheckParameterDialog open={dialog.open} checkParameterId={dialog.id} onClose={closeDialog} />
      )}
      {dialog.action === "delete" && dialog.id !== null && (
        <DeleteCheckParameterDialog open={dialog.open} onClose={closeDialog} checkParameterId={dialog.id} />
      )}
    </div>
  );
}
