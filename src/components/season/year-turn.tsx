"use client";

import { clsx } from "clsx";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Valance } from "@/components/brand/stall";
import { buttonStyles } from "@/components/ui/button-styles";
import { Burst, Lights, useRestOffscreen, useSeason } from "./season";

const COPY = {
  eve: {
    title: "Swap 2026 for 2027",
    body: "Before the year turns, list one thing you've stopped using. Someone nearby could start theirs with it.",
  },
  "new-year": {
    title: "Happy New Year 2027",
    body: "Start it with a clearer cupboard. List one thing you stopped using last year, and pick who it goes to.",
  },
};

/** The year hanging up as four tags. Scrolling past turns the last one over, from 6 to 7. */
export function YearTurn() {
  const season = useSeason();
  const rest = useRestOffscreen();
  if (!season) return null;
  const { title, body } = COPY[season];
  return (
    <section aria-labelledby="year-heading" className="year tone-berry overflow-clip text-white">
      <div className="relative bg-(--stall)">
        <Lights />
        <div className="shell grid items-center gap-x-12 pb-10 lg:min-h-[31rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:pb-10">
          <div className="relative z-10 max-lg:order-2 max-lg:pt-9">
            <h2 id="year-heading" className="max-w-[12ch] font-display text-[clamp(2.2rem,5.4vw,4.4rem)] leading-[1] tracking-[-0.015em] text-balance">
              {title}
            </h2>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-white/95 sm:text-lg">{body}</p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link href="/listings/new" className={buttonStyles("inverse")}>
                List an item
              </Link>
              <Link href="/community" className={clsx(buttonStyles("ghost"), "!text-white hover:!bg-white/15")}>
                Share a New Year wish
              </Link>
            </div>
          </div>
          <div ref={rest} aria-hidden className="digits">
            <Burst color="var(--color-marigold)" className="burst-scroll -top-[2%] -right-[9%] w-[52%]" />
            <Burst color="var(--color-sky)" className="burst-scroll bottom-[-14%] right-[14%] w-[38%]" />
            <Digit value="2" drop="3.4rem" sway={5.2} />
            <Digit value="0" drop="5.6rem" sway={6.1} />
            <Digit value="2" drop="2.8rem" sway={5.6} />
            <Digit value="6" next="7" drop="4.6rem" sway={6.6} />
          </div>
        </div>
      </div>
      <Valance />
    </section>
  );
}

function Digit({ value, next, drop, sway }: { value: string; next?: string; drop: string; sway: number }) {
  return (
    <div className="digit" style={{ "--drop": drop, animationDuration: `${sway}s` } as CSSProperties}>
      <span className="digit-cord" />
      <span className={clsx("digit-body", next && "digit-turns")}>
        <span className="digit-face">{value}</span>
        {next && <span className="digit-face digit-next">{next}</span>}
      </span>
    </div>
  );
}
