"use client";

import { useState } from "react";
import { Activity, BookOpenText, Boxes, Filter, LayoutGrid, Package, RotateCcw, Search, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/common/components/ui/button";
import { Badge } from "@/common/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/common/components/ui/popover";
import { Separator } from "@/common/components/ui/separator";
import { DateRangeInput } from "@/common/components/form/date-range-input";
import SearchableSelect from "@/common/components/form/searchable-select";
import { TextInput } from "@/common/components/form/text-input";
import { showApiError } from "@/common/lib/show-api-error";
import { BatchStatus } from "@/features/batch/types/batch.types";
import { useGetUnits } from "@/features/plant/unit/hooks/use-units";
import { useGetMaterials } from "@/features/plant/material/hooks/use-materials";
import { MaterialType } from "@/features/plant/material/types/material.types";
import { useGetRecipes } from "@/features/recipe/recipe/hooks/use-recipe";
import { BatchesResponse, ReportFilterDetails, ReportFilterRequest } from "../types/report.types";
import { useGenerateProductionReport, useGetMetadata } from "../hooks/use-report-export";
import BatchListPdf from "./production-report/batch-list-pdf";
import { exportProductionCsv } from "./production-report/production-export.utils";
import ReportExportPopover from "./common/report-export-popover";
import { downloadPdfDocument, printPdfDocument } from "./common/report-pdf.utils";
import ReportSettingsDialog from "./report-configuration/report-settings-dialog";
import ReportCatalogDialog from "./report-catalog/report-catalog-dialog";

type Props = {
  filter: ReportFilterRequest;
  onFilterChange: (filter: ReportFilterRequest) => void;
  onReset: () => void;
};

export default function ReportFilter({ filter, onFilterChange, onReset }: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { data: units } = useGetUnits();
  const { data: products } = useGetMaterials();
  const { data: recipes } = useGetRecipes();
  const { data: metadata } = useGetMetadata();
  const { refetch: generateReport } = useGenerateProductionReport(filter);

  const prepareReport = async (): Promise<BatchesResponse[]> => {
    const result = await generateReport();
    if (result.isError || !result.data) {
      showApiError(result.error ?? new Error("Unable to generate batch report"));
      throw result.error ?? new Error("Unable to generate batch report");
    }
    return result.data;
  };

  const pdfFilterDetails: ReportFilterDetails = {
    fromDate: filter.fromDate,
    toDate: filter.toDate,
    batchStatus: filter.batchStatus,
    unitName: units?.find((u) => u.id === filter.unitId)?.name,
    productName: products?.find((p) => p.id === filter.productId)?.name,
    masterRecipeName: recipes?.find((r) => r.id === filter.masterRecipeId)?.name,
  };

  const activeFilterCount = [
    filter.fromDate || filter.toDate,
    filter.batchStatus,
    filter.unitId,
    filter.productId,
    filter.masterRecipeId,
  ].filter(Boolean).length;

  const updateFilter = <K extends keyof ReportFilterRequest>(key: K, value: ReportFilterRequest[K]) => {
    onFilterChange({ ...filter, [key]: value });
  };

  const handleExport = async (mode: "pdf" | "csv" | "print") => {
    try {
      setExporting(true);
      const batches = await prepareReport();
      if (mode === "csv") {
        exportProductionCsv(pdfFilterDetails, batches);
        return;
      }
      if (!metadata) return;
      const doc = <BatchListPdf detail={pdfFilterDetails} batches={batches} metadata={metadata} />;
      if (mode === "print") {
        await printPdfDocument(doc);
      } else {
        await downloadPdfDocument(doc, "production-report.pdf", "Production report PDF downloaded");
      }
    } catch {
      toast.error(mode === "csv" ? "Failed to export CSV" : mode === "print" ? "Failed to print PDF" : "Failed to generate PDF");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-sm">
        <TextInput
          icon={Search}
          value={filter.search ?? ""}
          placeholder="Search by batch, unit, product, recipe..."
          onChange={(e) => updateFilter("search", e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <Popover open={filterOpen} onOpenChange={setFilterOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5">
              <Filter className="size-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <Badge className="ml-0.5 h-4 min-w-4 rounded-full px-1 text-[10px] leading-none text-white">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 rounded-2xl p-4 sm:w-96">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Filters</span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setFilterOpen(false);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <Separator />

              <DateRangeInput
                label="Date Range"
                placeholder="Date Range"
                value={{ fromDate: filter.fromDate, toDate: filter.toDate }}
                allDateEnable
                onChange={({ fromDate, toDate }) => {
                  onFilterChange({ ...filter, fromDate, toDate });
                }}
              />

              <SearchableSelect
                label="Batch Status"
                value={filter.batchStatus}
                icon={Activity}
                onChange={(value) => updateFilter("batchStatus", typeof value === "string" ? (value as BatchStatus) : undefined)}
                placeholder="All Status"
                options={[BatchStatus.COMPLETED, BatchStatus.ABORTED].map((status) => ({
                  label: status,
                  value: status,
                }))}
              />

              <SearchableSelect
                label="Processing Unit"
                value={filter.unitId}
                icon={Boxes}
                onChange={(value) => updateFilter("unitId", typeof value === "number" ? value : undefined)}
                placeholder="All Unit"
                options={units?.map((m) => ({ label: m.name, value: m.id })) ?? []}
              />

              <SearchableSelect
                label="Product"
                value={filter.productId}
                icon={Package}
                onChange={(value) => updateFilter("productId", typeof value === "number" ? value : undefined)}
                placeholder="All Product"
                options={
                  products
                    ?.filter((f) => f.materialType === MaterialType.FINISHED_PRODUCT)
                    ?.map((m) => ({ label: m.name, value: m.id })) ?? []
                }
              />

              <SearchableSelect
                label="Master Recipe"
                value={filter.masterRecipeId}
                icon={BookOpenText}
                onChange={(value) => updateFilter("masterRecipeId", typeof value === "number" ? value : undefined)}
                placeholder="All Recipe"
                options={recipes?.map((m) => ({ label: m.name, value: m.id })) ?? []}
              />
            </div>
          </PopoverContent>
        </Popover>

        <Button variant="outline" size="icon" onClick={onReset} title="Reset filters" className="size-9 shrink-0">
          <RotateCcw className="size-4" />
        </Button>

        <ReportExportPopover
          canExportPdf={Boolean(metadata)}
          busy={exporting}
          onDownloadPdf={() => handleExport("pdf")}
          onExportCsv={() => handleExport("csv")}
          onPrint={() => handleExport("print")}
        />

        <Button variant="outline" size="icon" className="size-9 shrink-0" title="More Reports" onClick={() => setCatalogOpen(true)}>
          <LayoutGrid className="size-4" />
        </Button>

        <Button variant="outline" size="icon" className="size-9 shrink-0" title="Report Settings" onClick={() => setSettingsOpen(true)}>
          <Settings2 className="size-4" />
        </Button>
      </div>

      <ReportCatalogDialog open={catalogOpen} onOpenChange={setCatalogOpen} />
      <ReportSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
