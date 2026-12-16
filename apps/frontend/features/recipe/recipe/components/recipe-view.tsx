"use client";

import { useState } from "react";
import { useGetRecipes } from "../hooks/use-recipe";
import CreateRecipeDialog from "./create-recipe-dialog";
import UpdateRecipeDialog from "./update-recipe-dialog";
import DeleteRecipeDialog from "./delete-recipe-dialog";
import { useRouter } from "next/navigation";
import FeedbackState from "@/common/components/feedback-state";
import RecipeSkeleton from "./recipe-skeleton";
import DataTableSearch from "@/common/components/data-table/data-table-search";
import { Button } from "@/common/components/ui/button";
import { Eye, PencilLine, Plus, Rocket, Save, Trash2, Upload } from "lucide-react";
import { DataTable } from "@/common/components/data-table/data-table";
import columns from "./columns";
import ReleaseRecipeDialog from "./release-recipe-dialog";
import { RecipeStatus } from "../types/recipe.types";
import SaveAsRecipeDialog from "./save-as-recipe-dialog";
import RecipeFilter from "./import/import-dialog";
import ImportDialog from "./import/import-dialog";

export type DialogProp = {
  action: "create" | "edit" | "delete" | "release" | "save-as" | null;
  id: number | null;
  open: boolean;
};

export default function RecipeView() {
  const [importOpen, setImportOpen] = useState(false);
  const [dialog, setDialog] = useState<DialogProp>({ action: null, id: null, open: false });
  const closeDialog = () => setDialog({ open: false, action: null, id: null });
  const { data: recipes, isLoading: recipesIsLoading, isError: recipesIsError } = useGetRecipes();
  const loading = recipesIsLoading;
  const error = recipesIsError;
  const router = useRouter();
  if (loading) {
    return <RecipeSkeleton />;
  }
  if (error) {
    return <FeedbackState variant="error" />;
  }
  if (!recipes) {
    return <FeedbackState variant="empty" />;
  }

  return (
    <div className="flex flex-col rounded-2xl border shadow  bg-card p-2 sm:p-4 flex-1">
      <DataTable
        columns={columns}
        data={recipes ?? []}
        rowClassName="h-20"
        pageSize={10}
        toolbar={(table) => (
          <div className="flex items-center gap-2 justify-between">
            <DataTableSearch table={table} column="recipe" placeholder="Search recipes..." />
            <div className="flex gap-2 ">
              <Button variant="outline" className="h-8 sm:h-10 ml-auto" onClick={() => setImportOpen(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Button>
              <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
              <Button className="ml-auto text-white h-8 sm:h-10" onClick={() => setDialog({ open: true, action: "create", id: null })}>
                <Plus className="mr-2 h-4 w-4" />
                Add Recipe
              </Button>
            </div>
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
      {
        <>
          {dialog.action === "create" && <CreateRecipeDialog open onClose={closeDialog} />}
          {dialog.action === "edit" && dialog.id !== null && <UpdateRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
          {dialog.action === "delete" && dialog.id !== null && <DeleteRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
          {dialog.action === "save-as" && dialog.id !== null && <SaveAsRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
          {dialog.action === "release" && dialog.id !== null && <ReleaseRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />}
        </>
      }
    </div>
  );
}
