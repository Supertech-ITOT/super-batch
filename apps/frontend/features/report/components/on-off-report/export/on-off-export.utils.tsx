import { ReportMetadataResponse } from "../../../types/report.types";
import { OnOffReportResponse } from "../../../types/on-off-report.types";
import { downloadPdfDocument, printPdfDocument } from "../../common/report-pdf.utils";
import { formatReportFileDate } from "../../common/report-format.utils";
import OnOffReportPdf from "./on-off-report-pdf";

export type OnOffPdfOptions = {
  includeSessions?: boolean;
  maxSessions?: number;
  showLogs?: boolean;
  showBadQuality?: boolean;
};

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
      showLogs={options?.showLogs}
      showBadQuality={options?.showBadQuality}
    />,
    `on-off-report-${formatReportFileDate(report.startDate)}-to-${formatReportFileDate(report.endDate)}.pdf`,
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
      showLogs={options?.showLogs}
      showBadQuality={options?.showBadQuality}
    />,
  );
}
