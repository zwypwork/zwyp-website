"use client";

import { clsx } from "clsx";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Icon } from "@/components/icons/icon";

const PAIRS = [
  ["Guitar", "Cycle"],
  ["Film camera", "Record player"],
  ["Headphones", "Typewriter"],
  ["Board games", "Novels"],
  ["Armchair", "Desk lamp"],
  ["Running shoes", "Backpack"],
  ["Monstera", "Cookbooks"],
  ["Game controller", "Smart watch"],
] as const;

/**
 * Two bands of tape crossing the page, printed with swaps people make. They
 * slide in opposite directions as the page scrolls, so the motion follows
 * the reader instead of looping on its own.
 */
export function SwapRibbon() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const forward = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["-10%", "-10%"] : ["0%", "-22%"]);
  const backward = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["-10%", "-10%"] : ["-22%", "0%"]);

  return (
    <div ref={ref} aria-label="Swaps people make" className="relative overflow-hidden py-16 sm:py-24">
      <Band x={backward} tone="marigold" className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[2.5deg]" hidden />
      <Band x={forward} tone="violet" className="relative -rotate-[2.5deg]" />
    </div>
  );
}

function Band({
  x,
  tone,
  className,
  hidden,
}: {
  x: MotionValue<string>;
  tone: "violet" | "marigold";
  className?: string;
  hidden?: boolean;
}) {
  const pairs = tone === "violet" ? PAIRS : [...PAIRS].reverse();
  return (
    <div
      aria-hidden={hidden || undefined}
      className={clsx(
        "-mx-[5vw] py-4 sm:py-5",
        tone === "violet" ? "bg-ink-violet text-white shadow-lift" : "bg-marigold text-ink-violet",
        className,
      )}
    >
      <motion.ul style={{ x }} className="flex w-max items-center">
        {[...pairs, ...pairs, ...pairs].map(([a, b], index) => (
          <li key={index} className="flex shrink-0 items-center gap-3 px-6 font-display text-xl whitespace-nowrap sm:gap-4 sm:px-9 sm:text-[1.7rem]">
            {a}
            <Icon
              name="swap"
              strokeWidth={2.2}
              className={clsx("size-5 sm:size-6", tone === "violet" ? "text-marigold" : "text-violet")}
            />
            {b}
            <Icon name="sparkle" className={clsx("ml-6 size-4 sm:ml-9", tone === "violet" ? "text-lilac" : "text-ink-violet/50")} />
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
