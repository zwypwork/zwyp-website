"use client";

import { useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react";
import { ARROW_BOTTOM, ARROW_TOP } from "@/components/brand/logo-mark";
import { GLYPHS, type GlyphName } from "@/components/landing/object-glyphs";

/** `null` means empty hands: that person is receiving something free. */
type Prop = GlyphName | null;

/** One short trade per loop: what each person holds and what they say. */
const ACTS: { title: string; give: Prop; get: Prop; ask: string; reply: string }[] = [
  { title: "Swap what you have for what you want.", give: "guitar", get: "camera", ask: "Swap my guitar for your camera?", reply: "Deal, it's a swap!" },
  { title: "Ask for what you need from people nearby.", give: null, get: "headphones", ask: "I need them for my classes.", reply: "Then they're yours, free!" },
  { title: "Trade what you're done with for something new.", give: "book", get: "gamepad", ask: "My books for your controller?", reply: "You're on!" },
  { title: "Give away what you no longer use.", give: "bike", get: null, ask: "Want my old cycle? It's free.", reply: "Yes please, thank you!" },
];

const GROUND = 252;
const WIDTH = 640;
const LEFT = 170;
const RIGHT = 470;
const HAND = 40;
const GAP = RIGHT - LEFT - HAND * 2;

/**
 * The top of the home page: a headline that changes with each trade the scene
 * plays. The page's real heading stays fixed for search engines and screen
 * readers; the changing lines are decoration.
 */
export function HomeHero() {
  const [act, setAct] = useState(0);

  return (
    <section className="shell grid items-center gap-4 pt-6 pb-8 sm:pt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-4 lg:pt-10 lg:pb-10">
      <h1 className="sr-only">{ACTS[0].title}</h1>
      <div>
        <div aria-hidden className="grid font-display text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.04] tracking-[-0.025em] text-ink-violet text-balance">
          {ACTS.map((item, index) => (
            <p
              key={index === act ? `on-${index}` : index}
              className={`col-start-1 row-start-1 max-w-[14ch] ${index === act ? "rise-in" : "invisible"}`}
            >
              {item.title}
            </p>
          ))}
        </div>
        <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-muted">
          Zwyp is a free barter app for India. Exchange things with people nearby, or give them away. No money needed.
        </p>
      </div>
      <SwapScene act={act} onLoop={() => setAct((current) => (current + 1) % ACTS.length)} className="w-full" />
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
  const [act, setAct] = useState(0);
  return <SwapScene act={act} tone={tone} onLoop={() => setAct((current) => (current + 1) % ACTS.length)} className={className} />;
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
    return () => observer.disconnect();
  }, []);

  function nextAct(event: AnimationEvent<SVGSVGElement>) {
    if (event.animationName === "scene-clock") onLoop();
  }

  const { give, get, ask, reply } = ACTS[act];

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
      <line x1="24" x2={WIDTH - 24} y1={GROUND} y2={GROUND} stroke={tone === "dark" ? "rgba(255,255,255,0.28)" : "var(--color-line)"} strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />

      <g transform={`translate(${LEFT} ${GROUND})`}>
        <g data-anim="walk-a">
          <Person color="var(--color-spark)" facing={1} />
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
          <circle r="25" fill="var(--color-violet)" />
          {give && get ? (
            <g transform="translate(-17 -17) scale(0.34)" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
              <path d={ARROW_TOP} />
              <path d={ARROW_BOTTOM} />
            </g>
          ) : (
            <g transform="translate(-15 -15.5) scale(1.25)" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {GLYPHS.gift.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          )}
        </g>
      </g>

      <Bubble anim="say-a" text={ask} anchor={LEFT - 58} top={20} tail={LEFT - 22} align="start" />
      <Bubble anim="say-b" text={reply} anchor={RIGHT + 58} top={76} tail={RIGHT + 22} align="end" />
    </svg>
  );
}

function Person({ color, facing }: { color: string; facing: 1 | -1 }) {
  return (
    <>
      <ellipse cy="2" rx="28" ry="5" fill="var(--color-ink-violet)" opacity="0.08" />
      <rect data-anim="leg-1" x="-13" y="-32" width="9" height="32" rx="4.5" fill="var(--color-ink-violet)" />
      <rect data-anim="leg-2" x="4" y="-32" width="9" height="32" rx="4.5" fill="var(--color-ink-violet)" />
      <g data-anim="bob">
        <rect x={facing === 1 ? 20 : -36} y="-76" width="16" height="10" rx="5" fill={color} />
        <rect x="-30" y="-114" width="60" height="86" rx="28" fill={color} />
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

function Thing({ prop }: { prop: GlyphName }) {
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
