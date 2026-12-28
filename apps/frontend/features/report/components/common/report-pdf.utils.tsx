import React from "react";
import { pdf, type DocumentProps } from "@react-pdf/renderer";
import { toast } from "sonner";

export function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
    win.addEventListener("load", () => {
      win.focus();
      win.print();
    });
  } else {
    window.print();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
