import type React from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";
import { toast } from "sonner";
import { triggerBlobDownload } from "./blob-download.utils";

export { triggerBlobDownload };

export async function downloadPdfDocument(
  element: React.ReactElement<DocumentProps>,
  fileName: string,
  successMessage: string,
) {
  const blob = await pdf(element).toBlob();
  triggerBlobDownload(blob, fileName);
  toast.success(successMessage);
}

export async function printPdfDocument(element: React.ReactElement<DocumentProps>) {
  const blob = await pdf(element).toBlob();
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    const triggerPrint = () => {
      win.focus();
      win.print();
    };
    if (win.document?.readyState === "complete") {
      triggerPrint();
    } else {
      win.addEventListener("load", triggerPrint, { once: true });
    }
  } else {
    window.print();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
