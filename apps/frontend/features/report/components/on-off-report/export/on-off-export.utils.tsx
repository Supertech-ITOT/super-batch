import { ReportMetadataResponse } from "../../../types/report.types";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { downloadPdfDocument, printPdfDocument } from "../../common/report-pdf.utils";
import OnOffReportPdf from "./on-off-report-pdf";

export type OnOffPdfOptions = {
  includeSessions?: boolean;
  maxSessions?: number;
};

const safeName = (value: string) => value.replace(/[T:]/g, "-").slice(0, 16);

export async function downloadOnOffPdf(
  report: OnOffReportResponse,
  metadata: ReportMetadataResponse,
  options?: OnOffPdfOptions,
) {
  await downloadPdfDocument(
    <OnOffReportPdf
      report={report}
      metadata={metadata}
      includeSessions={options?.includeSessions}
      maxSessions={options?.maxSessions}
    />,
    `on-off-report-${safeName(report.startDate)}-to-${safeName(report.endDate)}.pdf`,
    "ON-OFF report PDF downloaded",
  );
}

export async function printOnOffPdf(
  report: OnOffReportResponse,
  metadata: ReportMetadataResponse,
  options?: OnOffPdfOptions,
) {
  await printPdfDocument(
    <OnOffReportPdf
      report={report}
      metadata={metadata}
      includeSessions={options?.includeSessions}
      maxSessions={options?.maxSessions}
    />,
  );
}
