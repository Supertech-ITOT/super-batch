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
  useGetControlRecipeSOPsByControlRecipeId,
  useGetSummaryByControlRecipeId,
} from "../../control_recipe_sop/hooks/use-control-recipe-sop";
import { ControlRecipeResponse } from "../types/control-recipe.types";
import { buildControlRecipeExportData } from "../utils/control-recipe-export.utils";

export function useControlRecipeExport() {
  const [exportItem, setExportItem] = useState<ControlRecipeResponse | null>(null);
  const [busyExport, setBusyExport] = useState<SopExportAction | null>(null);

  const sopsQuery = useGetControlRecipeSOPsByControlRecipeId(exportItem?.id);
  const summaryQuery = useGetSummaryByControlRecipeId(exportItem?.id ?? 0);
  const metadataQuery = useGetMetadata(Boolean(exportItem));

  const handleControlRecipeExport = useCallback(
    async (action: SopExportAction) => {
      if (!exportItem) return;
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

        const data = buildControlRecipeExportData(exportItem, sops, summary);
        await runSopExportAction(action, data, metadata);
        setExportItem(null);
      } catch (error) {
        showApiError(error);
      } finally {
        setBusyExport(null);
      }
    },
    [exportItem, sopsQuery, summaryQuery, metadataQuery],
  );

  return {
    exportItem,
    setExportItem,
    busyExport,
    handleControlRecipeExport,
  };
}
