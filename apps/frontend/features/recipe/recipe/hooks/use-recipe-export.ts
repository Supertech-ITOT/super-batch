"use client";

import { useCallback, useState } from "react";
import { showApiError } from "@/common/lib/show-api-error";
import {
  getFallbackExportMetadata,
  runSopExportAction,
  SopExportAction,
} from "@/features/common/components/export/sop-export.utils";
import { useGetMetadata } from "@/features/report/hooks/use-report-export";
import {
  useGetRecipeSOPsByRecipeId,
  useGetSummaryByRecipeId,
} from "../../recipe_sop/hooks/use-recipe-sop";
import { RecipeResponse } from "../types/recipe.types";
import { buildRecipeExportData } from "../utils/recipe-export.utils";

export function useRecipeExport() {
  const [exportRecipe, setExportRecipe] = useState<RecipeResponse | null>(null);
  const [busyExport, setBusyExport] = useState<SopExportAction | null>(null);

  const sopsQuery = useGetRecipeSOPsByRecipeId(exportRecipe?.id);
  const summaryQuery = useGetSummaryByRecipeId(exportRecipe?.id ?? 0);
  const metadataQuery = useGetMetadata(Boolean(exportRecipe));

  const handleRecipeExport = useCallback(
    async (action: SopExportAction) => {
      if (!exportRecipe) return;
      setBusyExport(action);
      try {
        const [sops, summary] = await Promise.all([
          sopsQuery.data ? Promise.resolve(sopsQuery.data) : sopsQuery.refetch().then((r) => {
            if (r.error) throw r.error;
            return r.data;
          }),
          summaryQuery.data ? Promise.resolve(summaryQuery.data) : summaryQuery.refetch().then((r) => {
            if (r.error) throw r.error;
            return r.data;
          }),
        ]);

        if (!sops || !summary) return;

        let metadata = null;
        if (action !== "csv") {
          metadata = metadataQuery.data ?? (await metadataQuery.refetch()).data ?? getFallbackExportMetadata();
        }

        const data = buildRecipeExportData(exportRecipe, sops, summary);
        await runSopExportAction(action, data, metadata);
        setExportRecipe(null);
      } catch (error) {
        showApiError(error);
      } finally {
        setBusyExport(null);
      }
    },
    [exportRecipe, sopsQuery, summaryQuery, metadataQuery],
  );

  return {
    exportRecipe,
    setExportRecipe,
    busyExport,
    handleRecipeExport,
  };
}
