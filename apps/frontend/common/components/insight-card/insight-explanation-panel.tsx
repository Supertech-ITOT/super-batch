"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { InsightExplanation, TooltipPosition } from "./insight-card.types";

type Props = {
  open: boolean;
  explanation: InsightExplanation;
  position: TooltipPosition | null;
};

export default function InsightExplanationPanel({ open, explanation, position }: Props) {
  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open && position && (
        <div
          key="insight-explanation-anchor"
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            width: 340,
            transform: position.placeBelow ? "translate(-50%, 0)" : "translate(-50%, -100%)",
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: position.placeBelow ? -10 : 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: position.placeBelow ? -6 : 6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-xl border bg-background p-4 shadow-2xl will-change-transform"
          >
            <div
              className={`absolute left-1/2 size-3 -translate-x-1/2 rotate-45 bg-background ${
                position.placeBelow ? "-top-1.5 border-l border-t" : "-bottom-1.5 border-b border-r"
              }`}
            />
            <div className="pointer-events-none absolute -left-5 -top-5 size-20 rounded-full bg-primary/20 blur-3xl" />

            <p className="relative mb-3 text-sm font-semibold tracking-tight text-primary">{explanation.title}</p>

            <div className="relative mb-3 rounded-lg border bg-card p-2.5">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-primary">Calculation</p>
              <p className="text-xs leading-relaxed">{explanation.calculation}</p>
            </div>

            <div className="relative mb-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-primary">What it means</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{explanation.description}</p>
            </div>

            {explanation.improve.length > 0 && (
              <div className="relative mb-3">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary">How to improve</p>
                <ul className="space-y-1.5">
                  {explanation.improve.map((item, index) => (
                    <li key={index} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {explanation.benefits.length > 0 && (
              <div className="relative">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary">Benefits</p>
                <ul className="space-y-1.5">
                  {explanation.benefits.map((item, index) => (
                    <li key={index} className="flex gap-2 text-xs leading-relaxed">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
