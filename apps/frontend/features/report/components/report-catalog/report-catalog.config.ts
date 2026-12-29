import {
  Activity,
  BellRing,
  FlaskConical,
  Gauge,
  Power,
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
    id: "on-off",
    title: "ON-OFF Runtime Report",
    description:
      "Calculate equipment running duration, start cycles, utilization %, and ON/OFF session timelines based on 1/0 (true/false) TagLog transitions.",
    category: "Operations",
    icon: Power,
    status: "available",
    highlights: ["1/0 Duration", "Start Cycles", "Utilization %", "Session Log"],
    accentClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  {
    id: "tag-trend",
    title: "Tag Trend & Telemetry",
    description:
      "Live and historical multi-tag PV line trends with dual Y-axis comparison, duration presets, quality filtering, and CSV export from TagLog history.",
    category: "Telemetry & Utilities",
    icon: Activity,
    status: "available",
    highlights: ["Multi-Tag 2 PV", "Live 5s Mode", "From / To Range", "Chart & Table"],
    accentClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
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
