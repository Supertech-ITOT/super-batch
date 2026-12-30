import { toDisplayText } from "@/common/lib/format-enum";
import { SopExportData } from "@/features/common/components/export/sop-export-pdf";
import {
  fmtExportDate,
  getQuantityUnit,
  mapSopExportSteps,
  sanitizeFileName,
} from "@/features/common/components/export/sop-export.utils";
import { ControlRecipeSOPResponse, ControlRecipeSOPSummary } from "../../control_recipe_sop/types/control_recipe-sop-types";
import { ControlRecipeResponse } from "../types/control-recipe.types";

export function buildControlRecipeExportData(
  controlRecipe: ControlRecipeResponse,
  sops: ControlRecipeSOPResponse[],
  summary: ControlRecipeSOPSummary,
): SopExportData {
  const unit = getQuantityUnit(controlRecipe.unit?.recipeQuantityType);
  return {
    fileBaseName: `ControlRecipe_${sanitizeFileName(controlRecipe.batchNo)}`,
    title: `Control Recipe - ${controlRecipe.batchNo}`,
    subtitle: "Scheduled control recipe specification, material summary, and step-by-step SOP configuration.",
    quantityUnit: unit,
    details: [
      { label: "Batch No", value: controlRecipe.batchNo },
      { label: "Control Recipe", value: controlRecipe.name },
      { label: "Status", value: toDisplayText(controlRecipe.status) },
      { label: "Master Recipe", value: controlRecipe.recipe?.name ?? "-" },
      { label: "Product", value: controlRecipe.recipe?.product ?? "-" },
      { label: "Unit", value: `${controlRecipe.unit?.name ?? "-"} (${controlRecipe.unit?.code ?? "-"})` },
      { label: "Batch Size", value: `${controlRecipe.batchSize} KG` },
      { label: "Shift Incharge", value: controlRecipe.shiftIncharge?.name ?? "-" },
      { label: "Scheduled At", value: fmtExportDate(controlRecipe.scheduledAt) },
      { label: "Created By", value: controlRecipe.createdBy?.name ?? "-" },
      { label: "Created At", value: fmtExportDate(controlRecipe.createdAt) },
      { label: "Description", value: controlRecipe.recipe?.description || "-" },
    ],
    stats: {
      batchSize: summary.batchSize ?? controlRecipe.batchSize ?? 0,
      totalSteps: summary.totalSteps ?? sops.length,
      totalMaterials: summary.totalMaterials ?? 0,
      totalDuration: summary.totalDuration ?? 0,
    },
    materialSummary: (summary.materials ?? []).map((m) => ({ name: m.name, stdQty: m.stdQty })),
    steps: mapSopExportSteps(sops, unit),
  };
}
