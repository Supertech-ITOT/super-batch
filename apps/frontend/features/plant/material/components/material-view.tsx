"use client";
import { Button } from "@/common/components/ui/button";
import { Separator } from "@/common/components/ui/separator";
import { PackageCheckIcon, PencilLine, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import CreateMaterialDialog from "./create-material-dialog";
import { columns } from "./columns";
import UpdateMaterialDialog from "./update-material-dialog";
import DeleteMaterialDialog from "./delete-material-dialog";
import { useGetMaterials } from "../hooks/use-materials";
import DataTableSearch from "@/common/components/data-table/data-table-search";
import { DataTable } from "@/common/components/data-table/data-table";
import MaterialSkeleton from "./material-skeleton";
import FeedbackState from "@/common/components/feedback-state";

type MaterialAction = "create" | "edit" | "delete";
export type MaterialDialogState = {
  open: boolean;
  action: MaterialAction | null;
  id: number | null;
};
export default function MaterialView() {
  const [dialog, setDialog] = useState<MaterialDialogState>({ open: false, action: null, id: null });
  const { data: materials, isLoading: materialsLoading, isError: materialsIsError } = useGetMaterials();
  const loading = materialsLoading;
  const error = materialsIsError;
  const closeDialog = () => setDialog({ open: false, action: null, id: null });

  if (loading) {
    return <MaterialSkeleton />;
  }
  if (error) {
    return <FeedbackState variant="error" />;
  }
  if (!materials) {
    return <FeedbackState variant="empty" />;
  }
  return (
    <div className="flex flex-1 min-w-0 flex-col rounded-2xl border bg-card p-2 shadow sm:p-4 lg:min-h-0 lg:overflow-hidden">
      <div className="flex shrink-0 justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border shadow sm:size-28">
            <PackageCheckIcon className="size-8 text-primary sm:size-16" />
          </div>
          <div className="flex min-w-0 flex-col">
            <h1 className="font-bold text-lg uppercase tracking-wider text-primary sm:text-xl">Materials</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">Manage process materials associated with equipment.</p>
          </div>
        </div>
      </div>
      <Separator className="my-2 shrink-0" />
      <div className="min-w-0 flex-1 lg:min-h-0">
        <DataTable
          columns={columns}
          data={materials ?? []}
          rowClassName="h-14.5"
          pageSize={10}
          tableClassName="min-h-[500px] lg:min-h-0"
          toolbar={(table) => (
            <div className="flex items-center gap-2">
              <DataTableSearch table={table} placeholder="Search materials..." />
              <Button className="ml-auto text-white h-8 sm:h-10" onClick={() => setDialog({ open: true, action: "create", id: null })}>
                <Plus className="mr-2 h-4 w-4" />
                Add Material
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
      {
        <>
          {dialog.action === "create" && <CreateMaterialDialog open onClose={closeDialog} />}
          {dialog.action === "edit" && dialog.id !== null && <UpdateMaterialDialog open={dialog.open} materialId={dialog.id} onClose={closeDialog} />}
          {dialog.action === "delete" && dialog.id !== null && (
            <DeleteMaterialDialog open={dialog.open} materialId={dialog.id} onClose={closeDialog} />
          )}
        </>
      }
    </div>
  );
}
