"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { HERO_TRADES } from "@/lib/data/showcase";
import { ShowcasePhoto } from "./showcase-photo";

const HOLD_MS = 2600;
const SWAPPED_MS = 2800;

/** Horizontal offset between the two slots, as a share of one card's width. */
const SLOT_SHIFT = "117.4%";

/**
 * Hero visual: two neighbours and the things they brought. The photos trade
 * columns, then the stage moves on to the next pair.
 */
export function SwapStage() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setTimeout(
      () => {
        if (swapped) {
          setSwapped(false);
          setIndex((value) => (value + 1) % HERO_TRADES.length);
        } else {
          setSwapped(true);
        }
      },
      swapped ? SWAPPED_MS : HOLD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [swapped, reduceMotion]);

  const trade = HERO_TRADES[index];
  const sides = [trade.left, trade.right] as const;

  return (
    <figure className="relative mx-auto w-full max-w-[600px]">
      <figcaption className="sr-only">
        {trade.left.person} swaps their {trade.left.item.name.toLowerCase()} for {trade.right.person}&apos;s{" "}
        {trade.right.item.name.toLowerCase()}.
      </figcaption>

      <div aria-hidden className="relative aspect-[100/64]">
        {/* One child per pair, so the next pair waits for this one to leave. */}
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={index}
            className="absolute inset-0"
            exit={{ opacity: 0, y: 24, scale: 0.96, transition: { duration: 0.35 } }}
          >
            {sides.map((side, slot) => {
              const atRight = swapped ? slot === 0 : slot === 1;
              return (
                <motion.div
                  key={side.item.id}
                  className="absolute top-0 left-0 w-[46%]"
                  style={{ zIndex: slot === 0 ? 2 : 1 }}
                  initial={{ opacity: 0, y: -28, rotate: atRight ? 10 : -10, x: atRight ? SLOT_SHIFT : "0%" }}
                  animate={{
                    opacity: 1,
                    x: atRight ? SLOT_SHIFT : "0%",
                    // The leading card lifts over the other as they cross.
                    y: swapped ? [0, slot === 0 ? -34 : 26, 0] : 0,
                    rotate: atRight ? 3.5 : -4,
                  }}
                  transition={{
                    x: { type: "spring", stiffness: 70, damping: 15 },
                    y: { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
                    rotate: { type: "spring", stiffness: 90, damping: 12 },
                    opacity: { duration: 0.4 },
                  }}
                >
                  <PhotoCard name={side.item.name}>
                    <ShowcasePhoto item={side.item} sizes="(min-width: 1024px) 260px, 46vw" priority={index === 0} />
                  </PhotoCard>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <motion.div
          className="absolute top-[34%] left-1/2 z-10 grid size-14 -translate-x-1/2 place-items-center rounded-full shadow-lift ring-4 ring-paper sm:size-16"
          animate={{
            rotate: swapped ? 180 : 0,
            backgroundColor: swapped ? "var(--color-marigold)" : "var(--color-violet)",
            color: swapped ? "var(--color-ink-violet)" : "#ffffff",
          }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
        >
          <Icon name="swap" className="size-7" strokeWidth={2.2} />
        </motion.div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-[8%]">
        {sides.map((side) => (
          <AnimatePresence key={side === trade.left ? "left" : "right"} mode="wait" initial={false}>
            <motion.div
              key={`${index}-${side.person}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[32%] bg-mist font-display text-lg text-violet">
                {side.person[0]}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block font-semibold text-ink">{side.person}</span>
                <span className="block truncate text-sm text-muted">{side.area}</span>
              </span>
            </motion.div>
          </AnimatePresence>
        ))}
      </div>
    </figure>
  );
}

/** A photo mounted like a print, with the item's swap tag pinned to it. */
function PhotoCard({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[22px] bg-white p-2 shadow-lift ring-1 ring-line/60">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-mist">{children}</div>
      <span
        className="swap-tag absolute -top-3 left-3 !min-h-0 py-1.5 text-xs whitespace-nowrap shadow-press sm:left-4 sm:text-sm"
        style={{ "--tag-bg": "#fff", "--tag-fg": "var(--color-ink-violet)" } as React.CSSProperties}
      >
        {name}
      </span>
    </div>
  );
}
