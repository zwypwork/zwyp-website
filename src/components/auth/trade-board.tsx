"use client";

import Link from "next/link";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Valance } from "@/components/brand/stall";
import { SwapLoop } from "@/components/landing/swap-scene";
import { Lights, LogoHat } from "@/components/season/season";
import { LogoMark } from "@/components/brand/logo-mark";

/** Example trades shown on the board; each pair is "have" then "want". */
const PAIRS: [string, string][] = [
  ["guitar", "cycle"],
  ["film camera", "drone"],
  ["bookshelf", "desk chair"],
  ["cricket bat", "badminton set"],
  ["sewing machine", "mixer grinder"],
];

const HOLD_MS = 2200;
const SWAPPED_MS = 2000;

/**
 * Brand panel for the sign-in screens. The headline "Your ___ for their ___"
 * physically trades its two tags, then moves on to the next example.
 */
export function TradeBoard() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setTimeout(
      () => {
        if (swapped) {
          setSwapped(false);
          setIndex((value) => (value + 1) % PAIRS.length);
        } else {
          setSwapped(true);
        }
      },
      swapped ? SWAPPED_MS : HOLD_MS,
    );
    return () => window.clearTimeout(timer);
  }, [swapped, reduceMotion]);

  const [have, want] = PAIRS[index];
  const first = swapped ? want : have;
  const second = swapped ? have : want;

  return (
    <section
      aria-label="How Zwyp works"
      className="stall tone-violet lg:sticky lg:top-0 lg:h-dvh"
    >
      <Lights className="lg:absolute lg:inset-x-0 lg:top-0" />
      <div className="stall-top flex flex-col justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-10 lg:h-[calc(100%-36px)] lg:px-14 lg:pt-10 lg:pb-0">
      <Link href="/" aria-label="Zwyp home" className="flex w-fit items-center gap-3 rounded-lg">
        <span className="relative">
          <LogoMark className="size-9" />
          <LogoHat />
        </span>
        <span className="font-display text-[26px] leading-none tracking-tight">zwyp</span>
      </Link>

      <div className="pt-7 pb-3 lg:py-0">
        <p className="sr-only">
          Your {have} for their {want}.
        </p>
        <LayoutGroup>
          <div
            aria-hidden
            className="font-display text-[clamp(2.4rem,7.5vw,4.4rem)] leading-[1.08] tracking-[-0.01em] lg:text-[clamp(2.8rem,4.6vw,4.6rem)]"
          >
            <div className="flex flex-wrap items-center gap-x-[0.28em] gap-y-2">
              <span>Your</span>
              <WordTag key={`${index}-${first}`} word={first} tone={swapped ? "want" : "have"} arriving={!swapped} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-[0.28em] gap-y-2">
              <span>for their</span>
              <WordTag key={`${index}-${second}`} word={second} tone={swapped ? "have" : "want"} arriving={!swapped} />
            </div>
          </div>
        </LayoutGroup>
      </div>

      <p className="max-w-[38ch] text-base leading-relaxed text-white/90 max-lg:hidden">
        Trade the things you&apos;ve outgrown with people nearby who want them. Nobody pays, everybody
        gets something.
      </p>
      <SwapLoop tone="dark" className="-mb-1 w-full max-w-xl max-lg:hidden" />
      </div>
      <Valance />
    </section>
  );
}

type WordTagProps = {
  word: string;
  tone: "have" | "want";
  /** True when the tag is arriving as part of a new pair rather than a swap. */
  arriving: boolean;
};

/**
 * One tag in the headline. Both slots share `layoutId`s, so when the words
 * trade places Motion animates each tag from its old slot to the new one.
 */
function WordTag({ word, tone, arriving }: WordTagProps) {
  return (
    <motion.span
        layoutId={word}
        initial={arriving ? { opacity: 0, rotate: -14, y: -18 } : false}
        animate={{ opacity: 1, rotate: 0, y: 0 }}
        transition={{
          layout: { type: "spring", stiffness: 140, damping: 18 },
          default: { type: "spring", stiffness: 220, damping: 14 },
        }}
        className="swap-tag !min-h-0 !py-[0.12em] !pr-[0.45em] !pl-[0.95em] font-display text-[0.82em] [--eyelet-x:0.42em]"
        style={
          {
            "--tag-bg": tone === "have" ? "#fff" : "var(--color-marigold)",
            "--tag-fg": "var(--color-ink-violet)",
            mask: "radial-gradient(circle at var(--eyelet-x) 50%, transparent 0.1em, #000 0.115em)",
            WebkitMask: "radial-gradient(circle at var(--eyelet-x) 50%, transparent 0.1em, #000 0.115em)",
          } as React.CSSProperties
        }
      >
        {word}
      </motion.span>
  );
}
