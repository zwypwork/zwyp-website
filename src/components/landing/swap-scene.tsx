"use client";

import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react";
import { ARROW_BOTTOM, ARROW_TOP } from "@/components/brand/logo-mark";
import { Valance } from "@/components/brand/stall";
import { ItemRing } from "@/components/landing/item-ring";
import { HatShape, Lights, NightSky, useSeason } from "@/components/season/season";
import { HeroActions } from "@/components/landing/session-actions";
import type { Listing } from "@/types/market";
import { GLYPHS, type GlyphName } from "@/components/landing/object-glyphs";

type Year = "2026" | "2027";

/** `null` means empty hands: that person is receiving something free. */
type Prop = GlyphName | Year | null;

type Act = { title: string; give: Prop; get: Prop; ask: string; reply: string };

/** One short trade per loop: what each person holds and what they say. */
const ACTS: Act[] = [
  { title: "Swap what you have for what you want.", give: "guitar", get: "camera", ask: "Swap my guitar for your camera?", reply: "Deal, it's a swap!" },
  { title: "Ask for what you need from people nearby.", give: null, get: "headphones", ask: "I need them for my classes.", reply: "Then they're yours, free!" },
  { title: "Trade what you're done with for something new.", give: "book", get: "gamepad", ask: "My books for your controller?", reply: "You're on!" },
  { title: "Give away what you no longer use.", give: "bike", get: null, ask: "Want my old cycle? It's free.", reply: "Yes please, thank you!" },
];

/** Opens the show around New Year. */
const YEAR_ACTS: Act[] = [
  { title: "Swap your old 2026 for a brand new 2027.", give: "2026", get: "2027", ask: "Swap my 2026 for your 2027?", reply: "Deal. Happy New Year!" },
  ...ACTS,
];

const useActs = () => (useSeason() ? YEAR_ACTS : ACTS);

const GROUND = 252;
const WIDTH = 640;
const LEFT = 170;
const RIGHT = 470;
const HAND = 40;
const GAP = RIGHT - LEFT - HAND * 2;

/**
 * The top of the home page: the headline changes with each trade the two people
 * play, while the market's newest items go round behind them. The page's real
 * heading stays fixed for search engines and screen readers.
 */
export function HomeHero({ items }: { items: Listing[] }) {
  const acts = useActs();
  const season = useSeason();
  const [act, setAct] = useState(0);

  return (
    <section className={`${season ? "tone-night" : "tone-violet"} overflow-x-clip text-white`}>
      <div className="relative isolate bg-(--stall)">
        {season && <NightSky />}
        <Lights className="!bg-transparent lg:-mb-9" />
        <div className="shell grid gap-x-6 pt-7 sm:pt-10 lg:min-h-[min(41rem,calc(100svh-7rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:pt-0">
          <div className="flex flex-col justify-center lg:py-12">
            <h1 className="sr-only">{ACTS[0].title}</h1>
            <div aria-hidden className="grid font-display text-[clamp(2.35rem,5.2vw,4.7rem)] leading-[1] tracking-[-0.015em] text-balance">
              {acts.map((item, index) => (
                <p key={index === act ? `on-${index}` : index} className={`col-start-1 row-start-1 max-w-[13ch] ${index === act ? "rise-in" : "invisible"}`}>
                  {item.title}
                </p>
              ))}
            </div>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-white/90 sm:text-lg">
              Zwyp is a free barter app for India. Exchange things with people nearby, or give them away. No money needed.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <HeroActions />
            </div>
          </div>
          <div className="relative flex flex-col justify-end">
            <div className="-mb-24 grid h-[17.5rem] place-items-center sm:-mb-28 sm:h-[22rem] lg:-mb-32 lg:h-[27rem]">
              <ItemRing items={items} />
            </div>
            <SwapScene act={act} tone="dark" onLoop={() => setAct((current) => (current + 1) % acts.length)} className={`pointer-events-none relative -mb-2 w-full ${season ? "[--legs:var(--color-lilac)]" : ""}`} />
          </div>
        </div>
      </div>
      <Valance />
    </section>
  );
}

/**
 * The home page's opening moment: two people walk in, one makes an offer in a
 * speech bubble, the other agrees, they trade, and each walks off with the
 * other's thing. Each loop plays a different trade. Pure CSS animation, paused
 * while off screen and left still for people who prefer less motion.
 */
/** The scene on its own, cycling through every trade. For places without the changing headline. */
export function SwapLoop({ className, tone }: { className?: string; tone?: "light" | "dark" }) {
  const acts = useActs();
  const [act, setAct] = useState(0);
  return <SwapScene act={act} tone={tone} onLoop={() => setAct((current) => (current + 1) % acts.length)} className={className} />;
}

function SwapScene({
  act,
  onLoop,
  className,
  tone = "light",
}: {
  act: number;
  onLoop: () => void;
  className?: string;
  tone?: "light" | "dark";
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    // Hold still while the page moves, so a slow phone can give scrolling its full attention.
    let settle: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      node.dataset.scrolling = "";
      clearTimeout(settle);
      settle = setTimeout(() => delete node.dataset.scrolling, 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(settle);
    };
  }, []);

  function nextAct(event: AnimationEvent<SVGSVGElement>) {
    if (event.animationName === "scene-clock") onLoop();
  }

  const { give, get, ask, reply } = useActs()[act];
  // Hats need the room the lower bubble usually takes.
  const lift = useSeason() ? 12 : 0;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} 280`}
      className={`scene ${className ?? ""}`}
      data-paused={visible ? undefined : ""}
      onAnimationIteration={nextAct}
      style={{ ["--gap" as string]: `${GAP}px`, ["--half" as string]: `${GAP / 2}px` }}
      aria-hidden
    >
      <g data-anim="clock" />
      <line x1="24" x2={WIDTH - 24} y1={GROUND} y2={GROUND} stroke={tone === "dark" ? "rgba(255,255,255,0.4)" : "var(--color-line)"} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />

      <g transform={`translate(${LEFT} ${GROUND})`}>
        <g data-anim="walk-a">
          <Person color={tone === "dark" ? "var(--color-rani)" : "var(--color-spark)"} facing={1} />
        </g>
      </g>
      <g transform={`translate(${RIGHT} ${GROUND})`}>
        <g data-anim="walk-b">
          <Person color="var(--color-marigold)" facing={-1} />
        </g>
      </g>

      <g transform={`translate(${LEFT + HAND} ${GROUND - 70})`}>
        <g data-anim="item-a">
          {give && <Thing prop={give} />}
        </g>
      </g>
      <g transform={`translate(${RIGHT - HAND} ${GROUND - 70})`}>
        <g data-anim="item-b">
          {get && <Thing prop={get} />}
        </g>
      </g>

      <g transform={`translate(${(LEFT + RIGHT) / 2} ${GROUND - 46})`}>
        <g data-anim="badge">
          <circle r="25" fill={tone === "dark" ? "#fff" : "var(--color-violet)"} />
          {give && get ? (
            <g transform="translate(-17 -17) scale(0.34)" fill="none" stroke={tone === "dark" ? "var(--color-violet)" : "#fff"} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
              <path d={ARROW_TOP} />
              <path d={ARROW_BOTTOM} />
            </g>
          ) : (
            <g transform="translate(-15 -15.5) scale(1.25)" fill="none" stroke={tone === "dark" ? "var(--color-violet)" : "#fff"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {GLYPHS.gift.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          )}
        </g>
      </g>

      <Bubble anim="say-a" text={ask} anchor={LEFT - 58} top={20 - lift} tail={LEFT - 22} align="start" />
      <Bubble anim="say-b" text={reply} anchor={RIGHT + 58} top={76 - lift} tail={RIGHT + 22} align="end" />
    </svg>
  );
}

export function Person({ color, facing }: { color: string; facing: 1 | -1 }) {
  const season = useSeason();
  return (
    <>
      <ellipse cy="2" rx="28" ry="5" fill="#000" opacity="0.14" />
      <rect data-anim="leg-1" x="-13" y="-32" width="9" height="32" rx="4.5" fill="var(--legs, var(--color-ink-violet))" />
      <rect data-anim="leg-2" x="4" y="-32" width="9" height="32" rx="4.5" fill="var(--legs, var(--color-ink-violet))" />
      <g data-anim="bob">
        <rect x={facing === 1 ? 20 : -36} y="-76" width="16" height="10" rx="5" fill={color} />
        <rect x="-30" y="-114" width="60" height="86" rx="28" fill={color} />
        {season && (
          <g transform={`translate(${facing * -5} -108) rotate(${facing * -10})`}>
            <HatShape stripe={color === "var(--color-rani)" ? "var(--color-spark)" : "var(--color-rani)"} />
          </g>
        )}
        <g data-anim="blink">
          <circle cx={-9 + facing * 4} cy="-88" r="4.5" fill="var(--color-ink-violet)" />
          <circle cx={9 + facing * 4} cy="-88" r="4.5" fill="var(--color-ink-violet)" />
        </g>
        <ellipse cx={-16 + facing * 4} cy="-77" rx="5" ry="3" fill="#fff" opacity="0.35" />
        <ellipse cx={16 + facing * 4} cy="-77" rx="5" ry="3" fill="#fff" opacity="0.35" />
        <path
          d={`M${-6 + facing * 4} -77q6 6 12 0`}
          fill="none"
          stroke="var(--color-ink-violet)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Thing({ prop }: { prop: GlyphName | Year }) {
  if (prop === "2026" || prop === "2027") {
    return (
      <g transform="translate(0 9) scale(0.84)">
        <path d="M-33 -12 L-21 -22 H33 V22 H-21 L-33 12Z" fill={prop === "2027" ? "var(--color-marigold)" : "#fff"} />
        <circle cx="-23" r="3.5" fill="var(--color-ink-violet)" />
        <text x="6" y="7.5" textAnchor="middle" fill="var(--color-ink-violet)" fontSize="21" fontFamily="var(--font-display)">
          {prop}
        </text>
      </g>
    );
  }
  return (
    <g>
      <rect x="-24" y="-24" width="48" height="48" rx="10" fill="#fff" stroke="var(--color-line)" strokeWidth="1.5" />
      <g
        transform="translate(-15 -15) scale(1.25)"
        fill="none"
        stroke="var(--color-ink-violet)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[prop].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </g>
  );
}

/** A comic speech bubble sized to its line, with a tail pointing at the speaker. */
function Bubble({
  anim,
  text,
  anchor,
  top,
  tail,
  align,
}: {
  anim: string;
  text: string;
  anchor: number;
  top: number;
  tail: number;
  align: "start" | "end";
}): ReactNode {
  const width = Math.round(text.length * 8.9 + 36);
  const height = 48;
  const x = align === "start" ? anchor : anchor - width;
  const base = top + height;
  const shape = `M${x + 12} ${top}h${width - 24}a12 12 0 0 1 12 12v${height - 24}a12 12 0 0 1-12 12H${tail + 9}l${align === "start" ? 2 : -2} 18-${align === "start" ? 15 : 3} -18H${x + 12}a12 12 0 0 1-12-12v${-(height - 24)}a12 12 0 0 1 12-12Z`;

  return (
    <g data-anim={anim}>
      <path d={shape} transform="translate(3 3)" fill="var(--color-ink-violet)" />
      <path d={shape} fill="#fff" stroke="var(--color-ink-violet)" strokeWidth="2" strokeLinejoin="round" />
      <text
        x={x + width / 2}
        y={base - 18}
        textAnchor="middle"
        fill="var(--color-ink-violet)"
        fontSize="17"
        fontWeight="650"
        fontFamily="var(--font-sans)"
      >
        {text}
      </text>
    </g>
  );
}
