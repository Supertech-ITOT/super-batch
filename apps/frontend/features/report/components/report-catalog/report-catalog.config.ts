import {
  Activity,
  BellRing,
  FlaskConical,
  Gauge,
  Layers,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type ReportCatalogCategory =
  | "All"
  | "Telemetry & Utilities"
  | "Batch Analytics"
  | "Operations"
  | "Quality";

export type ReportCatalogStatus = "available" | "coming-soon";

export interface ReportCatalogItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<ReportCatalogCategory, "All">;
  icon: LucideIcon;
  status: ReportCatalogStatus;
  highlights: string[];
  accentClass: string;
}

export const REPORT_CATALOG_CATEGORIES: ReportCatalogCategory[] = [
  "All",
  "Telemetry & Utilities",
  "Batch Analytics",
  "Operations",
  "Quality",
];

/**
 * Central registry for all configurable reports.
 * To add a new report, append an entry here and map its `id` in `ReportCatalogDialog`.
 */
export const REPORT_CATALOG: ReportCatalogItem[] = [
  {
    id: "consumption",
    title: "Consumption Report",
    description:
      "Analyze tag-based utility and resource consumption across 7-day, 7-7 weekly, 30-day, or custom date ranges with trend comparisons, cost estimates, and PDF export.",
    category: "Telemetry & Utilities",
    icon: Gauge,
    status: "available",
    highlights: ["Multi-Tag", "7-7 / 30 Day", "Totalizer & Delta", "PDF & Print"],
    accentClass: "bg-primary/10 text-primary border-primary/20",
  },
  {
    id: "production-summary",
    title: "Production Summary",
    description:
      "Cross-batch throughput, completion rates, standard vs actual cycle times, and unit utilization summary.",
    category: "Batch Analytics",
    icon: Layers,
    status: "coming-soon",
    highlights: ["Unit KPIs", "Throughput", "Batch Yield"],
    accentClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  {
    id: "tag-trend",
    title: "Tag Trend & Telemetry",
    description:
      "High-resolution time-series trends, min/max/avg envelopes, and anomaly highlights from TagLog history.",
    category: "Telemetry & Utilities",
    icon: Activity,
    status: "coming-soon",
    highlights: ["Time-Series", "Min / Max / Avg", "Quality Audit"],
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  {
    id: "material-variance",
    title: "Material Variance",
    description:
      "Compare recipe standard quantities against actual material additions across finished products and date windows.",
    category: "Batch Analytics",
    icon: FlaskConical,
    status: "coming-soon",
    highlights: ["Std vs Actual", "Loss %", "Cost Impact"],
    accentClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  {
    id: "alarm-event",
    title: "Alarm & Event Report",
    description:
      "Audit critical equipment alarms, frequency rankings, acknowledgement times, and downtime attribution.",
    category: "Operations",
    icon: BellRing,
    status: "coming-soon",
    highlights: ["Top Alarms", "MTTR", "Shift Breakdown"],
    accentClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    id: "quality-compliance",
    title: "Quality & Compliance",
    description:
      "Consolidated pass/fail rates, in-process check deviations, and electronic signature audit trail ready for QA.",
    category: "Quality",
    icon: ShieldCheck,
    status: "coming-soon",
    highlights: ["Pass / Fail", "Deviations", "QA Ready"],
    accentClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
  },
];
