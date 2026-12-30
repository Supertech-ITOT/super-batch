"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye, PencilLine, Plus, Rocket, Save, Trash2 } from "lucide-react";
import { useGetRecipes } from "../hooks/use-recipe";
import CreateRecipeDialog from "./create-recipe-dialog";
import UpdateRecipeDialog from "./update-recipe-dialog";
import DeleteRecipeDialog from "./delete-recipe-dialog";
import FeedbackState from "@/common/components/feedback-state";
import RecipeSkeleton from "./recipe-skeleton";
import DataTableSearch from "@/common/components/data-table/data-table-search";
import { Button } from "@/common/components/ui/button";
import { DataTable } from "@/common/components/data-table/data-table";
import columns from "./columns";
import ReleaseRecipeDialog from "./release-recipe-dialog";
import { RecipeStatus } from "../types/recipe.types";
import SaveAsRecipeDialog from "./save-as-recipe-dialog";
import { RecipeExportDialog } from "@/features/common/components/export/recipe-export-dialog";
import { useRecipeExport } from "../hooks/use-recipe-export";

export type DialogProp = {
  action: "create" | "edit" | "delete" | "release" | "save-as" | null;
  id: number | null;
  open: boolean;
};

export default function RecipeView() {
  const [dialog, setDialog] = useState<DialogProp>({ action: null, id: null, open: false });
  const { exportRecipe, setExportRecipe, busyExport, handleRecipeExport } = useRecipeExport();
  const closeDialog = () => setDialog({ open: false, action: null, id: null });
  const { data: recipes, isLoading: recipesIsLoading, isError: recipesIsError } = useGetRecipes();
  const router = useRouter();

  if (recipesIsLoading) {
    return <RecipeSkeleton />;
  }
  if (recipesIsError) {
    return <FeedbackState variant="error" />;
  }
  if (!recipes) {
    return <FeedbackState variant="empty" />;
  }

  return (
    <div className="flex flex-col rounded-2xl border shadow bg-card p-2 sm:p-4 flex-1">
      <DataTable
        columns={columns}
        data={recipes ?? []}
        rowClassName="h-20"
        pageSize={10}
        toolbar={(table) => (
          <div className="flex items-center gap-2 justify-between">
            <DataTableSearch table={table} column="recipe" placeholder="Search recipes..." />
            <Button className="ml-auto text-white h-8 sm:h-10" onClick={() => setDialog({ open: true, action: "create", id: null })}>
              <Plus className="mr-2 h-4 w-4" />
              Add Recipe
            </Button>
          </div>
        )}
        contextMenu={{
          label: "Action",
          items: [
            {
              label: "View",
              icon: Eye,
              onClick: (row) => router.push(`/Recipe/edit?id=${row.id}`),
            },
            {
              label: "Edit",
              icon: PencilLine,
              onClick: (row) => setDialog({ action: "edit", id: row.id, open: true }),
            },
            {
              label: "Save As",
              icon: Save,
              onClick: (row) => setDialog({ action: "save-as", id: row.id, open: true }),
            },
            {
              label: "Export",
              icon: Download,
              onClick: (row) => setExportRecipe(row),
            },
            {
              label: "Release",
              icon: Rocket,
              onClick: (row) => setDialog({ action: "release", id: row.id, open: true }),
              show: (row) => row.status === RecipeStatus.UNRELEASED,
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

      {dialog.action === "create" && <CreateRecipeDialog open onClose={closeDialog} />}
      {dialog.action === "edit" && dialog.id !== null && <UpdateRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
      {dialog.action === "delete" && dialog.id !== null && <DeleteRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
      {dialog.action === "save-as" && dialog.id !== null && <SaveAsRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
      {dialog.action === "release" && dialog.id !== null && <ReleaseRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}

      <RecipeExportDialog
        open={Boolean(exportRecipe)}
        onOpenChange={(open) => {
          if (!open) setExportRecipe(null);
        }}
        title={exportRecipe ? `Export ${exportRecipe.name}` : "Export Recipe"}
        busyAction={busyExport}
        onExport={handleRecipeExport}
      />
    </div>
  );
}
