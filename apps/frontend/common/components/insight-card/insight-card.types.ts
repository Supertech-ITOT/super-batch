export type InsightStatus = "up" | "mid" | "down";
export type InsightChartType = "line" | "area" | "bar";

export type InsightExplanation = {
  title: string;
  calculation: string;
  description: string;
  improve: string[];
  benefits: string[];
};

export type InsightCardProps = {
  title: string;
  value: string;
  change: number;
  description?: string;
  icon: React.ElementType;
  status?: InsightStatus;
  chart?: number[];
  chartType?: InsightChartType;
  explanation?: InsightExplanation;
};

export type TooltipPosition = {
  top: number;
  left: number;
  placeBelow: boolean;
};

export const STATUS_COLOR: Record<InsightStatus, string> = {
  up: "var(--primary)",
  mid: "#eab308",
  down: "var(--destructive)",
};

export function getTooltipPosition(rect: DOMRect, tooltipWidth = 340, margin = 12): TooltipPosition {
  const centeredLeft = rect.left + rect.width / 2;
  const left = Math.min(Math.max(centeredLeft, tooltipWidth / 2 + margin), window.innerWidth - tooltipWidth / 2 - margin);
  const placeBelow = rect.top < 320;
  return {
    top: placeBelow ? rect.bottom + 10 : rect.top - 10,
    left,
    placeBelow,
  };
}
