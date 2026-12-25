"use client";

import { clsx } from "clsx";
import { createContext, use, useCallback, type CSSProperties, type ReactNode } from "react";
import type { Season } from "@/lib/server/season";

const SeasonContext = createContext<Season>(null);

export function SeasonProvider({ season, children }: { season: Season; children: ReactNode }) {
  return <SeasonContext value={season}>{children}</SeasonContext>;
}

export const useSeason = () => use(SeasonContext);

/** Holds a decoration still while it's off screen. */
export function useRestOffscreen() {
  return useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => node.toggleAttribute("data-resting", !entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
}

/** A string of coloured bulbs along the top of a stall. Nothing outside the season. */
export function Lights({ className }: { className?: string }) {
  const rest = useRestOffscreen();
  return useSeason() ? <div ref={rest} aria-hidden className={clsx("lights", className)} /> : null;
}

/** A paper party hat, sitting on whatever is drawn at 0,0. */
export function HatShape({ stripe = "var(--color-rani)" }: { stripe?: string }) {
  return (
    <>
      <path d="M-15 0 L0 -30 L15 0 Q0 6 -15 0Z" fill="#fff" />
      <path d="M-15 0 L-10.5 -9 Q1 -4 12.5 -5 L15 0 Q0 6 -15 0Z M-6.5 -17 L-3 -24 Q1 -21 4.2 -21.6 L8 -14 Q0 -12.5 -6.5 -17Z" fill={stripe} />
      <circle cy="-31" r="5" fill="var(--color-marigold)" />
    </>
  );
}

/** The logo's hat. */
export function LogoHat() {
  if (!useSeason()) return null;
  return (
    <svg aria-hidden viewBox="-18 -38 36 44" className="pointer-events-none absolute -top-[13px] -left-[7px] w-[19px] -rotate-[24deg] overflow-visible">
      <g stroke="var(--color-ink-violet)" strokeWidth="1.5" strokeLinejoin="round">
        <HatShape />
      </g>
    </svg>
  );
}

/** One firework, opened out: rays with a spark at each end. */
export function Burst({ color, className, style }: { color: string; className?: string; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-100 -100 200 200" className={clsx("burst", className)} style={style}>
      {Array.from({ length: 14 }, (_, index) => {
        const long = index % 2 === 0;
        return (
          <g key={index} transform={`rotate(${(360 / 14) * index})`}>
            <path d={long ? "M0 -34V-74" : "M0 -26V-50"} stroke={color} strokeWidth={long ? 3.5 : 3} strokeLinecap="round" />
            <circle cy={long ? -88 : -62} r={long ? 4.5 : 3} fill={long ? "#fff" : color} />
          </g>
        );
      })}
    </svg>
  );
}

const FIREWORKS = [
  { color: "var(--color-marigold)", at: "top-[49%] -left-[7%] w-28 sm:top-[8%] sm:left-[41%] sm:w-56", wait: 0.9 },
  { color: "var(--color-rani)", at: "top-[5%] -right-[9%] w-32 sm:top-[6%] sm:right-[2%] sm:w-64", wait: 2.4 },
  { color: "var(--color-sky)", at: "top-[51%] left-[70%] w-24 sm:top-[3%] sm:left-[66%] sm:w-44", wait: 3.9 },
  { color: "var(--color-marigold)", at: "max-sm:hidden sm:bottom-[14%] sm:right-[4%] sm:w-40", wait: 4.9 },
];

/** Stars and fireworks behind the home page's opening scene. */
export function NightSky() {
  const rest = useRestOffscreen();
  return (
    <div ref={rest} aria-hidden className="sky">
      {FIREWORKS.map(({ color, at, wait }) => (
        <Burst key={at} color={color} className={at} style={{ animationDelay: `${wait}s` }} />
      ))}
    </div>
  );
}
