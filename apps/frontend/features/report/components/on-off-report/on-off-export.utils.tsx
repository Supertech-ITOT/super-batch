import { pdf } from "@react-pdf/renderer";
import { toast } from "sonner";
import { ReportMetadataResponse } from "../../types/report.types";
import { OnOffReportResponse } from "../../types/on-off-report.types";
import OnOffReportPdf from "./on-off-report-pdf";

export type OnOffPdfOptions = {
  includeSessions?: boolean;
  maxSessions?: number;
};

const triggerDownload = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export async function downloadOnOffPdf(
  report: OnOffReportResponse,
  metadata: ReportMetadataResponse,
  options?: OnOffPdfOptions,
) {
  const safeName = (value: string) => value.replace(/[T:]/g, "-").slice(0, 16);
  const blob = await pdf(
    <OnOffReportPdf
      report={report}
      metadata={metadata}
      includeSessions={options?.includeSessions}
      maxSessions={options?.maxSessions}
    />,
  ).toBlob();
  triggerDownload(blob, `on-off-report-${safeName(report.startDate)}-to-${safeName(report.endDate)}.pdf`);
  toast.success("ON-OFF report PDF downloaded");
}

export async function printOnOffPdf(
  report: OnOffReportResponse,
  metadata: ReportMetadataResponse,
  options?: OnOffPdfOptions,
) {
  const blob = await pdf(
    <OnOffReportPdf
      report={report}
      metadata={metadata}
      includeSessions={options?.includeSessions}
      maxSessions={options?.maxSessions}
    />,
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    win.addEventListener("load", () => {
      win.focus();
      win.print();
    });
  } else {
    window.print();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
