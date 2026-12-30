import { format, parseISO } from "date-fns";

export function formatReportNumber(val: number | null | undefined, digits = 2): string {
  return val === null || val === undefined || Number.isNaN(val)
    ? "-"
    : val.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function csvCell(val: string | number | null | undefined): string {
  return `"${String(val ?? "-").replace(/"/g, '""')}"`;
}

export function formatReportDate(iso?: string | null): string {
  if (!iso) return "-";
  try {
    return format(parseISO(iso.includes("T") ? iso : `${iso}T00:00:00`), "dd MMM yyyy");
  } catch {
    return iso;
  }
}

export function formatReportDateTime(iso?: string | null, withSeconds = false): string {
  if (!iso) return "-";
  try {
    const pattern = withSeconds ? "dd MMM yyyy, hh:mm:ss a" : "dd MMM yyyy, hh:mm a";
    return format(parseISO(iso.includes("T") ? iso : `${iso}T00:00:00`), pattern);
  } catch {
    return iso;
  }
}

export function formatReportFileDate(iso: string): string {
  try {
    return format(parseISO(iso.includes("T") ? iso : `${iso}T00:00:00`), "dd-MMM-yyyy");
  } catch {
    return iso.replace(/[T:]/g, "-").slice(0, 10);
  }
}

export function formatDayWindowLabel(dayStartHour?: number | null): string {
  const hour = dayStartHour ?? 7;
  if (hour === 0) return "00:00-24:00";
  const padded = `${String(hour).padStart(2, "0")}:00`;
  return `${padded}-${padded}`;
}

export function formatPdfDayWindow(dayStartHour?: number | null): string {
  const hour = (((dayStartHour ?? 7) % 24) + 24) % 24;
  if (hour === 0) return "12:00 AM - 12:00 AM (24h)";
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const label = `${String(h12).padStart(2, "0")}:00 ${suffix}`;
  return `${label} - ${label}`;
}

export function normalizeDateRangeBound(value: string, endOfDay: boolean): string {
  if (!value) return value;
  const datePart = value.split("T")[0];
  return `${datePart}T${endOfDay ? "23:59:59" : "00:00:00"}`;
}
