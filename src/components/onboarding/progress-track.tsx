"use client";

import { clsx } from "clsx";
import { motion } from "motion/react";

type ProgressTrackProps = {
  steps: string[];
  current: number;
};

/** Onboarding progress drawn as the logo's arrow travelling along a track. */
export function ProgressTrack({ steps, current }: ProgressTrackProps) {
  const progress = Math.min((current + 1) / steps.length, 1);

  return (
    <div
      className="flex w-full flex-col gap-2.5"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={steps.length}
      aria-valuenow={Math.min(current + 1, steps.length)}
      aria-valuetext={`Step ${Math.min(current + 1, steps.length)} of ${steps.length}: ${steps[current] ?? "Done"}`}
    >
      <div className="relative h-2 rounded-full bg-white/25">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-marigold"
          initial={false}
          animate={{ width: `${progress * 100}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        >
          <svg
            viewBox="0 0 12 16"
            className="absolute top-1/2 -right-1.5 h-4 w-3 hidden -translate-y-1/2 text-marigold"
            aria-hidden
          >
            <path d="M2 2l8 6-8 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.div>
      </div>
      <ol className="grid text-[15px]" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => (
          <li
            key={step}
            className={clsx(
              "transition-colors",
              index === current ? "font-bold text-white" : index < current ? "text-white" : "text-white/75",
            )}
          >
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
