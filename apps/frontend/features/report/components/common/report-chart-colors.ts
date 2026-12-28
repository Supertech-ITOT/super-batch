const BASE_SERIES_COLORS = [
  "#16A34A", // 1. Green
  "#3B82F6", // 2. Blue
  "#D97706", // 3. Amber
  "#6366F1", // 4. Indigo
  "#0D9488", // 5. Teal
  "#E11D48", // 6. Rose
  "#8B5CF6", // 7. Violet
  "#64748B", // 8. Slate
  "#0891B2", // 9. Cyan
  "#EA580C", // 10. Orange
  "#059669", // 11. Emerald
  "#7C3AED", // 12. Purple
];

/**
 * Returns a visually distinct color for each series.
 * Uses a curated enterprise palette first, then generates
 * additional colors using golden-angle hue distribution.
 */
export function getSeriesColor(index: number): string {
  if (!Number.isInteger(index) || index < 0) {
    throw new Error("Series index must be a non-negative integer.");
  }

  if (index < BASE_SERIES_COLORS.length) {
    return BASE_SERIES_COLORS[index];
  }

  const hue = Math.round(((index - BASE_SERIES_COLORS.length) * 137.508 + 190) % 360);

  return `hsl(${hue}, 58%, 48%)`;
}
