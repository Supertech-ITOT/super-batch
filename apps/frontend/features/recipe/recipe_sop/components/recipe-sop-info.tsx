"use client";

import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import { Circle, PencilLine, Trash2 } from "lucide-react";
import { useState } from "react";
import DeleteRecipeDialog from "../../recipe/components/delete-recipe-dialog";
import UpdateRecipeDialog from "../../recipe/components/update-recipe-dialog";
import { RecipeResponse, RecipeStatus, RecipeStatusBadgeStyles } from "../../recipe/types/recipe.types";
import { RecipeQuantityType } from "@/features/plant/unit/types/unit.types";

export type DialogProp = {
  action: "edit" | "delete" | null;
  id: number | null;
  open: boolean;
};

export default function RecipeSOPInfo({ recipe }: { recipe: RecipeResponse }) {
  const [dialog, setDialog] = useState<DialogProp>({ action: null, id: null, open: false });
  const closeDialog = () => setDialog({ open: false, action: null, id: null });

  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl border bg-muted/20 p-3 sm:p-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg font-semibold leading-6 text-primary sm:text-xl line-clamp-2">
            {recipe.name}
          </h1>
          <Badge className={`flex shrink-0 items-center gap-1.5 border font-semibold ${RecipeStatusBadgeStyles[recipe.status]}`}>
            <Circle className="h-2 w-2 fill-current" />
            {recipe.status === RecipeStatus.RELEASED ? "Released" : "UnReleased"}
          </Badge>
        </div>

        {recipe.description && (
          <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground sm:text-sm line-clamp-2">
            {recipe.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Badge variant="outline" className="bg-background text-xs">
            Unit: {recipe.unitRecipeResponse.name} [{recipe.unitRecipeResponse.code}]
          </Badge>
          <Badge variant="outline" className="bg-background text-xs">
            Qty Mode: {recipe.unitRecipeResponse.recipeQuantityType === RecipeQuantityType.PERCENTAGE ? "%" : "KG"}
          </Badge>
          <Badge variant="outline" className="bg-background text-xs">
            Size: {recipe.batchSize} KG
          </Badge>
        </div>
      </div>

      <div className="flex w-full shrink-0 gap-2 sm:w-auto">
        <Button
          size="sm"
          className="flex-1 gap-1.5 text-white sm:flex-none sm:min-w-24"
          onClick={() => setDialog({ action: "edit", id: recipe.id, open: true })}
        >
          <PencilLine className="h-4 w-4" />
          Edit
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="flex-1 gap-1.5 text-white sm:flex-none sm:min-w-24"
          onClick={() => setDialog({ action: "delete", id: recipe.id, open: true })}
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </div>

      {dialog.action === "edit" && dialog.id !== null && (
        <UpdateRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} />
      )}
      {dialog.action === "delete" && dialog.id !== null && (
        <DeleteRecipeDialog open={dialog.open} recipeId={dialog.id} onClose={closeDialog} redirect />
      )}
    </div>
  );
}
