"use client";
import { useEffect, useState } from "react";
import { useGetRecipeSOPsByRecipeId, useMoveDownRecipeSOP, useMoveUpRecipeSOP } from "../hooks/use-recipe-sop";
import columns from "./columns";
import RecipeInfo from "./recipe-sop-info";
import { recipeSOPActionType, RecipeSOPDialogType, RecipeSOPResponse } from "../types/recipe-sop-types";
import { toast } from "sonner";
import { showApiError } from "@/common/lib/show-api-error";
import { useGetRecipeById } from "../../recipe/hooks/use-recipe";
import RecipeSOPDialog from "./recipe-sop-dialog";
import RecipeSOPDeleteDialog from "./recipe-sop-delete-dialog";
import RecipeSOPSummary from "./recipe-sop-summary";
import FeedbackState from "@/common/components/feedback-state";
import { RecipeSOPSkeleton } from "./recipe-sop-skeleton";
import { ChevronsDown, ChevronsUp, CornerLeftDown, CornerLeftUp, Plus, SquarePen, Trash } from "lucide-react";
import { DataTable } from "@/common/components/data-table/data-table";
import { Button } from "@/common/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/common/components/ui/dialog";
import { useIsMobile } from "@/common/hooks/use-mobile";
import { RecipeStatus } from "../../recipe/types/recipe.types";

export default function RecipeSOPView({ recipeId }: { recipeId: number }) {
  const { data: recipe, isLoading: recipeIsLoading, isError: recipeIsError } = useGetRecipeById(recipeId);
  const { data: recipeSOP, isLoading: recipeSOPIsLoading, isError: recipeSopIsError } = useGetRecipeSOPsByRecipeId(recipeId);
  const error = recipeIsError || recipeSopIsError;
  const loading = recipeIsLoading || recipeSOPIsLoading;
  const hideDialog = recipe?.status === RecipeStatus.RELEASED;
  const nextStepNo = (recipeSOP?.length ?? 0) + 1;
  const isStackedView = useIsMobile(1023);

  const [dialog, setDialog] = useState<RecipeSOPDialogType>({ recipeId: recipeId, action: "create", stepNo: nextStepNo });
  const [mobileDialogOpen, setMobileDialogOpen] = useState(false);

  const { mutateAsync: moveUp } = useMoveUpRecipeSOP();
  const { mutateAsync: moveDown } = useMoveDownRecipeSOP();

  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  useEffect(() => {
    setDialog((prev) => ({ ...prev, recipeId: recipeId, stepNo: prev.action === "create" ? nextStepNo : prev.stepNo }));
  }, [recipeId, nextStepNo, recipeSOP]);

  const handleClose = () => {
    setSelectedRowId(null);
    setMobileDialogOpen(false);
    setDialog({ recipeId: recipeId, action: "create", stepNo: nextStepNo });
  };

  const openCreateStep = () => {
    setSelectedRowId(null);
    setDialog({ action: "create", stepNo: nextStepNo, recipeId });
    if (isStackedView) {
      setMobileDialogOpen(true);
    }
  };

  const handleAction = async (action: recipeSOPActionType, row: RecipeSOPResponse) => {
    switch (action) {
      case "move-up": {
        try {
          const res = await moveUp({ id: row.id, recipeId: recipeId });
          toast.success(res.message ?? "Moved up successfully.");
        } catch (err) {
          showApiError(err);
        }
        return;
      }
      case "move-down": {
        try {
          const res = await moveDown({ id: row.id, recipeId: recipeId });
          toast.success(res.message ?? "Moved down successfully.");
        } catch (err) {
          showApiError(err);
        }
        return;
      }
      case "create": {
        setDialog({ action, stepNo: nextStepNo, recipeId: recipeId });
        if (isStackedView) setMobileDialogOpen(true);
        return;
      }
      case "insert-below": {
        setDialog({ recipeId: recipeId, stepNo: row.stepNo + 1, action, recipeSOPId: row.id });
        if (isStackedView) setMobileDialogOpen(true);
        return;
      }
      case "delete": {
        setDialog({ recipeId: recipeId, recipeSOPId: row.id, stepNo: row.stepNo, action });
        return;
      }
      default: {
        setDialog({ recipeId: recipeId, recipeSOPId: row.id, stepNo: row.stepNo, action });
        if (isStackedView) setMobileDialogOpen(true);
        return;
      }
    }
  };

  if (loading) {
    return <RecipeSOPSkeleton />;
  }
  if (error) {
    return <FeedbackState variant="error" />;
  }
  if (!recipeSOP || !recipe) {
    return <FeedbackState variant="empty" />;
  }

  const formDialogContent = (
    <RecipeSOPDialog
      action={dialog.action}
      recipeId={recipeId}
      stepNo={dialog.action === "create" ? nextStepNo : dialog.stepNo}
      recipeSOPId={dialog.recipeSOPId}
      unitId={recipe.unitRecipeResponse.id}
      recipeQuantityType={recipe.unitRecipeResponse.recipeQuantityType}
      onSuccess={isStackedView ? handleClose : undefined}
    />
  );

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-2xl border bg-card p-2.5 shadow-sm sm:gap-4 sm:p-4">
      <RecipeInfo recipe={recipe} />

      {/* Main Dashboard Workspace */}
      <div className="flex min-h-0 min-w-0 flex-col gap-3 lg:h-[calc(100dvh-290px)] lg:min-h-135 lg:flex-row">
        {/* Steps Table */}
        <div className="flex min-h-95 min-w-0 w-full flex-1 flex-col overflow-hidden rounded-2xl border bg-card/60 p-2.5 shadow-xs sm:p-3 lg:h-full lg:min-h-0">
          <DataTable
            columns={columns}
            data={recipeSOP}
            compact
            rowClassName="h-12"
            tableClassName="min-h-0"
            toolbar={() => (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-primary sm:text-base">Process Steps</h2>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{recipeSOP.length}</span>
                </div>

                {!hideDialog && (
                  <Button size="sm" className="h-8 gap-1.5 text-white" onClick={openCreateStep}>
                    <Plus className="size-4" />
                    Add Step
                  </Button>
                )}
              </div>
            )}
            onRowClick={(r) => setSelectedRowId(r.id)}
            isRowSelected={(r) => r.id === selectedRowId}
            emptyMessage="No recipe steps added yet."
            contextMenu={
              !hideDialog
                ? {
                    label: "Step Actions",
                    items: [
                      {
                        label: "Add",
                        icon: Plus,
                        onClick: (row) => handleAction("create", row),
                      },
                      {
                        label: "Insert Above",
                        icon: CornerLeftUp,
                        onClick: (row) => handleAction("insert-above", row),
                      },
                      {
                        label: "Insert Below",
                        icon: CornerLeftDown,
                        onClick: (row) => handleAction("insert-below", row),
                      },
                      {
                        label: "Move Up",
                        icon: ChevronsUp,
                        onClick: (row) => handleAction("move-up", row),
                      },
                      {
                        label: "Move Down",
                        icon: ChevronsDown,
                        onClick: (row) => handleAction("move-down", row),
                      },
                      {
                        label: "Edit",
                        icon: SquarePen,
                        onClick: (row) => handleAction("edit", row),
                      },
                      {
                        label: "Delete",
                        icon: Trash,
                        variant: "destructive",
                        onClick: (row) => handleAction("delete", row),
                      },
                    ],
                  }
                : undefined
            }
          />
        </div>

        {/* Desktop Side Panel (hidden on mobile/tablet) */}
        {!hideDialog && (
          <div className="hidden min-h-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-xs lg:flex lg:h-full lg:w-97.5 lg:min-w-97.5 lg:max-w-97.5 xl:w-105 xl:min-w-105 xl:max-w-105 lg:flex-none">
            {formDialogContent}
          </div>
        )}
      </div>

      {/* Mobile / Tablet Step Dialog */}
      {!hideDialog && (
        <Dialog
          open={isStackedView && mobileDialogOpen && dialog.action !== "delete"}
          onOpenChange={(open) => {
            if (!open) handleClose();
          }}
        >
          <DialogContent className="flex h-[90dvh] max-h-[90dvh] w-[calc(100%-1rem)] max-w-lg flex-col overflow-hidden p-0">
            <DialogTitle className="sr-only">{dialog.action === "edit" ? "Edit Step" : "Create Step"}</DialogTitle>
            <div className="min-h-0 flex-1 overflow-hidden">{formDialogContent}</div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog (all screen sizes) */}
      {!hideDialog && dialog.action === "delete" && dialog.recipeSOPId && (
        <RecipeSOPDeleteDialog open id={dialog.recipeSOPId} recipeId={recipeId} onClose={handleClose} />
      )}

      {/* Summary Dashboard */}
      <div className="min-h-0 shrink-0">
        <RecipeSOPSummary recipeId={recipeId} />
      </div>
    </div>
  );
}
