"use client";

import { Badge } from "@/common/components/ui/badge";
import { Button } from "@/common/components/ui/button";
import { Circle, PencilLine, Trash2 } from "lucide-react";
import { useState } from "react";
import DeleteControlRecipeDialog from "../../control_recipe/components/delete-control-recipe-dialog";
import UpdateControlRecipeDialog from "../../control_recipe/components/update-control-recipe-dialog";
import { ControlRecipeResponse, ControlRecipeStatus, ControlRecipeStatusBadgeStyles } from "../../control_recipe/types/control-recipe.types";

export type DialogProp = {
  action: "edit" | "delete" | null;
  id: number | null;
  open: boolean;
};

export default function ControlRecipeSOPInfo({ controlRecipe }: { controlRecipe: ControlRecipeResponse }) {
  const [dialog, setDialog] = useState<DialogProp>({ action: null, id: null, open: false });
  const closeDialog = () => setDialog({ open: false, action: null, id: null });

  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl border bg-muted/20 p-3 sm:p-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-lg font-semibold leading-6 text-primary sm:text-xl line-clamp-2">
            {controlRecipe.name}
          </h1>
          <Badge className={`flex shrink-0 items-center gap-1.5 border font-semibold ${ControlRecipeStatusBadgeStyles[controlRecipe.status]}`}>
            <Circle className="h-2 w-2 fill-current" />
            {controlRecipe.status === ControlRecipeStatus.SCHEDULED ? "Scheduled" : "Transferred"}
          </Badge>
        </div>

        {controlRecipe.recipe.description && (
          <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground sm:text-sm line-clamp-2">
            {controlRecipe.recipe.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Badge variant="outline" className="bg-background text-xs">
            Unit: {controlRecipe.unit.name} [{controlRecipe.unit.code}]
          </Badge>
          <Badge variant="outline" className="bg-background text-xs">
            Size: {controlRecipe.batchSize} KG
          </Badge>
        </div>
      </div>

      <div className="flex w-full shrink-0 gap-2 sm:w-auto">
        <Button
          size="sm"
          className="flex-1 gap-1.5 text-white sm:flex-none sm:min-w-24"
          onClick={() => setDialog({ action: "edit", id: controlRecipe.id, open: true })}
        >
          <PencilLine className="h-4 w-4" />
          Edit
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="flex-1 gap-1.5 text-white sm:flex-none sm:min-w-24"
          onClick={() => setDialog({ action: "delete", id: controlRecipe.id, open: true })}
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </div>

      {dialog.action === "edit" && dialog.id !== null && (
        <UpdateControlRecipeDialog open={dialog.open} controlRecipeId={dialog.id} onClose={closeDialog} />
      )}
      {dialog.action === "delete" && dialog.id !== null && (
        <DeleteControlRecipeDialog open={dialog.open} controlRecipeId={dialog.id} onClose={closeDialog} redirect />
      )}
    </div>
  );
}
