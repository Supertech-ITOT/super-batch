import { toDisplayText } from "@/common/lib/format-enum";
import { SopExportData } from "@/features/common/components/export/sop-export-pdf";
import {
  fmtExportDate,
  getQuantityUnit,
  mapSopExportSteps,
  sanitizeFileName,
} from "@/features/common/components/export/sop-export.utils";
import { RecipeSOPResponse, RecipeSOPSummary } from "../../recipe_sop/types/recipe-sop-types";
import { RecipeResponse } from "../types/recipe.types";

export function buildRecipeExportData(
  recipe: RecipeResponse,
  sops: RecipeSOPResponse[],
  summary: RecipeSOPSummary,
): SopExportData {
  const unit = getQuantityUnit(recipe.unitRecipeResponse?.recipeQuantityType);
  return {
    fileBaseName: `Recipe_${sanitizeFileName(recipe.name)}`,
    title: `Recipe - ${recipe.name}`,
    subtitle: "Master recipe specification, material summary, and step-by-step SOP configuration.",
    quantityUnit: unit,
    details: [
      { label: "Recipe Name", value: recipe.name },
      { label: "Status", value: toDisplayText(recipe.status) },
      { label: "Product", value: `${recipe.materialRecipeResponse?.name ?? "-"} (${recipe.materialRecipeResponse?.code ?? "-"})` },
      { label: "Unit", value: `${recipe.unitRecipeResponse?.name ?? "-"} (${recipe.unitRecipeResponse?.code ?? "-"})` },
      { label: "Batch Size", value: `${recipe.batchSize} KG` },
      { label: "Created By", value: recipe.userRecipeResponse?.name ?? "-" },
      { label: "Created At", value: fmtExportDate(recipe.createdAt) },
      { label: "Description", value: recipe.description || "-" },
    ],
    stats: {
      batchSize: summary.batchSize ?? recipe.batchSize ?? 0,
      totalSteps: summary.totalSteps ?? sops.length,
      totalMaterials: summary.totalMaterials ?? 0,
      totalDuration: summary.totalDuration ?? 0,
    },
    materialSummary: (summary.materials ?? []).map((m) => ({ name: m.name, stdQty: m.stdQty })),
    steps: mapSopExportSteps(sops, unit),
  };
}
