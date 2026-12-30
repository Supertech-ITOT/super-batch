import { format } from "date-fns";
import { toast } from "sonner";
import { minutesToADuration } from "@/common/utils/duration.util";
import { RecipeQuantityType } from "@/features/plant/unit/types/unit.types";
import { RecipeSOPResponse } from "@/features/recipe/recipe_sop/types/recipe-sop-types";
import { ControlRecipeSOPResponse } from "@/features/scheduler/control_recipe_sop/types/control_recipe-sop-types";
import { ReportMetadataResponse } from "@/features/report/types/report.types";
import { triggerBlobDownload } from "@/features/report/components/common/blob-download.utils";
import { downloadPdfDocument, printPdfDocument } from "@/features/report/components/common/report-pdf.utils";
import { SopExportData, SopExportPDF, SopExportStep } from "./sop-export-pdf";

export type SopExportAction = "pdf" | "csv" | "print";

const csvCell = (val: string | number | null | undefined) => `"${String(val ?? "-").replace(/"/g, '""')}"`;

export const sanitizeFileName = (name: string) =>
  name.trim().replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "export";

export const fmtExportDate = (val?: string | null) => {
  if (!val) return "-";
  const d = new Date(val);
  if (Number.isNaN(d.getTime()) || d.getTime() === 0) return "-";
  return format(d, "dd MMM yyyy, hh:mm a");
};

export const getQuantityUnit = (type?: RecipeQuantityType) =>
  type === RecipeQuantityType.PERCENTAGE ? "%" : "KG";

export function mapSopExportSteps(
  sops: (RecipeSOPResponse | ControlRecipeSOPResponse)[],
  unit: string,
): SopExportStep[] {
  return [...sops]
    .sort((a, b) => a.stepNo - b.stepNo)
    .map((step) => ({
      stepNo: step.stepNo,
      message: step.message || "-",
      stdTime: step.stdTime ?? 0,
      transitionName: step.transitionName || "-",
      actionName: step.actionName || "-",
      parametersText:
        step.parameters?.length > 0
          ? [...step.parameters]
              .sort((a, b) => a.parameterName.localeCompare(b.parameterName))
              .map((p) => `${p.parameterName}: ${p.stdValue.toFixed(2)}`)
              .join("\n")
          : "-",
      materialsText:
        step.materials?.length > 0
          ? [...step.materials]
              .sort((a, b) => a.materialName.localeCompare(b.materialName))
              .map((m) => `${m.materialName}: ${m.stdQty.toFixed(2)} ${unit}`)
              .join("\n")
          : "-",
      sourceCode: step.fromEquipment?.code ?? "",
      destCode: step.toEquipment?.code ?? "-",
    }));
}

export function getFallbackExportMetadata(): ReportMetadataResponse {
  let name = "User";
  let email = "-";
  try {
    const stored = JSON.parse(localStorage.getItem("user") ?? "null") as { name?: string; email?: string } | null;
    name = stored?.name ?? name;
    email = stored?.email ?? email;
  } catch {
    // ignore malformed storage
  }
  return {
    companyName: "SuperBatch",
    generatedBy: name,
    generatedByEmail: email,
    generatedAt: new Date().toISOString(),
    companyLogo: "",
  };
}

export function exportSopCsv(data: SopExportData) {
  const lines: string[] = [];
  lines.push(csvCell(data.title));
  lines.push("");

  lines.push("Details");
  for (const item of data.details) {
    lines.push([csvCell(item.label), csvCell(item.value)].join(","));
  }
  lines.push("");

  lines.push("Summary");
  lines.push([csvCell("Batch Size (KG)"), csvCell(data.stats.batchSize.toFixed(2))].join(","));
  lines.push([csvCell("Total Steps"), csvCell(data.stats.totalSteps)].join(","));
  lines.push([csvCell("Total Materials"), csvCell(data.stats.totalMaterials)].join(","));
  lines.push([csvCell("Total Duration"), csvCell(minutesToADuration(data.stats.totalDuration))].join(","));
  lines.push("");

  if (data.materialSummary.length > 0) {
    const totalMaterialQty = data.materialSummary.reduce((sum, m) => sum + m.stdQty, 0);
    lines.push("Material Summary");
    lines.push([csvCell("Material"), csvCell(`Standard Qty (${data.quantityUnit})`)].join(","));
    for (const m of data.materialSummary) {
      lines.push([csvCell(m.name), csvCell(m.stdQty.toFixed(2))].join(","));
    }
    lines.push([csvCell("Total"), csvCell(totalMaterialQty.toFixed(2))].join(","));
    lines.push("");
  }

  lines.push("SOP Steps");
  lines.push(
    [
      csvCell("Step"),
      csvCell("Message"),
      csvCell("Std Time"),
      csvCell("Process"),
      csvCell("Parameters"),
      csvCell("Materials"),
      csvCell("Source → Dest"),
    ].join(","),
  );
  for (const s of data.steps) {
    const processText = `Transition: ${s.transitionName}\nAction: ${s.actionName}`;
    const routeText = s.sourceCode ? `${s.sourceCode} → ${s.destCode}` : s.destCode;
    lines.push(
      [
        csvCell(s.stepNo),
        csvCell(s.message),
        csvCell(minutesToADuration(s.stdTime)),
        csvCell(processText),
        csvCell(s.parametersText),
        csvCell(s.materialsText),
        csvCell(routeText),
      ].join(","),
    );
  }

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  triggerBlobDownload(blob, `${data.fileBaseName}.csv`);
  toast.success("CSV exported successfully.");
}

export async function exportSopPdf(data: SopExportData, metadata: ReportMetadataResponse) {
  await downloadPdfDocument(<SopExportPDF data={data} metadata={metadata} />, `${data.fileBaseName}.pdf`, "PDF exported successfully.");
}

export async function printSopPdf(data: SopExportData, metadata: ReportMetadataResponse) {
  await printPdfDocument(<SopExportPDF data={data} metadata={metadata} />);
}

export async function runSopExportAction(
  action: SopExportAction,
  data: SopExportData,
  metadata: ReportMetadataResponse | null,
) {
  if (action === "csv") {
    exportSopCsv(data);
  } else if (action === "pdf" && metadata) {
    await exportSopPdf(data, metadata);
  } else if (action === "print" && metadata) {
    await printSopPdf(data, metadata);
  }
}
