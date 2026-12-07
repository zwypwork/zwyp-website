"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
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
 * Two bands of real swaps sliding in opposite directions as the page
 * scrolls, so the motion follows the reader instead of looping on its own.
 */
export function SwapRibbon() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const forward = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["0%", "0%"] : ["-4%", "-30%"]);
  const backward = useTransform(scrollYProgress, [0, 1], reduceMotion ? ["-25%", "-25%"] : ["-34%", "-8%"]);

  return (
    <div ref={ref} aria-label="Swaps people make" className="relative overflow-hidden py-10 sm:py-14">
      <div className="flex -rotate-2 flex-col gap-3 sm:gap-4">
        <motion.ul style={{ x: forward }} className="flex w-max gap-3 sm:gap-4">
          {[...PAIRS, ...PAIRS].map(([a, b], index) => (
            <Pair key={index} a={a} b={b} tone={index % 3 === 0 ? "violet" : "white"} />
          ))}
        </motion.ul>
        <motion.ul aria-hidden style={{ x: backward }} className="flex w-max gap-3 sm:gap-4">
          {[...PAIRS.slice(4), ...PAIRS, ...PAIRS.slice(0, 4)].map(([a, b], index) => (
            <Pair key={index} a={b} b={a} tone={index % 4 === 1 ? "marigold" : "white"} />
          ))}
        </motion.ul>
      </div>
    </div>
  );
}

const TONES = {
  white: { bg: "#ffffff", fg: "var(--color-ink-violet)" },
  violet: { bg: "var(--color-violet)", fg: "#ffffff" },
  marigold: { bg: "var(--color-marigold)", fg: "var(--color-ink-violet)" },
} as const;

function Pair({ a, b, tone }: { a: string; b: string; tone: keyof typeof TONES }) {
  const colours = TONES[tone];
  return (
    <li className="flex shrink-0 items-center gap-2 rounded-full bg-white/50 p-1.5 pr-2 shadow-press ring-1 ring-white backdrop-blur-sm">
      <span
        className="swap-tag !min-h-0 py-2 text-sm font-semibold whitespace-nowrap sm:text-base"
        style={{ "--tag-bg": colours.bg, "--tag-fg": colours.fg } as React.CSSProperties}
      >
        {a}
      </span>
      <Icon name="swap" className="size-5 text-violet" strokeWidth={2} />
      <span className="pr-2 text-sm font-semibold whitespace-nowrap text-ink-violet sm:text-base">{b}</span>
    </li>
  );
}
