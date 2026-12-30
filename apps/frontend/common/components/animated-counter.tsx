"use client";

import { useEffect, useRef } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";

type AnimatedCounterProps = {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  useLocale?: boolean;
  className?: string;
  /** Optional custom formatter (overrides decimals/useLocale/prefix/suffix). */
  formatValue?: (current: number) => string;
};

/**
 * Reusable Framer/Motion count-up number component for KPI and stat cards.
 * Respects `prefers-reduced-motion` and updates the DOM directly via ref for 60fps performance
 * without causing React re-renders on every animation frame.
 */
export function AnimatedCounter({
  value,
  decimals = 0,
  duration = 1.4,
  prefix = "",
  suffix = "",
  useLocale = true,
  className,
  formatValue,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const safeValue = Number.isFinite(value) ? value : 0;
  const motionValue = useMotionValue(0);

  const renderText = (latest: number) => {
    if (formatValue) return formatValue(latest);
    const formatted = useLocale
      ? latest.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : latest.toFixed(decimals);
    return `${prefix}${formatted}${suffix}`;
  };

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion) {
      motionValue.set(safeValue);
      node.textContent = renderText(safeValue);
      return;
    }

    const controls = animate(motionValue, safeValue, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        node.textContent = renderText(latest);
      },
      onComplete: () => {
        node.textContent = renderText(safeValue);
      },
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeValue, duration, decimals, prefix, suffix, useLocale, prefersReducedMotion]);

  return (
    <span ref={ref} className={className}>
      {renderText(prefersReducedMotion ? safeValue : 0)}
    </span>
  );
}
