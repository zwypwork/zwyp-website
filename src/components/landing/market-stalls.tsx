import { clsx } from "clsx";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Coin, Gift, Parcel } from "@/components/brand/objects";
import { toneClass, type Tone } from "@/components/brand/stall";
import { buttonStyles, type ButtonVariant } from "@/components/ui/button-styles";
import { Person } from "./swap-scene";

type StallCard = { tone: Tone; title: string; body: string; link: { href: string; label: string }; button: ButtonVariant; art: ReactNode; isNew?: boolean };

const STALLS: StallCard[] = [
  {
    tone: "marigold",
    title: "Swap, and scratch for coins",
    body: "When both of you confirm a swap, you each get a card to scratch. The coins inside are yours to spend here.",
    link: { href: "/coins", label: "How coins work" },
    button: "inverse",
    isNew: true,
    art: <Coin size={190} className="max-sm:scale-[0.62]" />,
  },
  {
    tone: "rani",
    title: "Spend them in the Shop",
    body: "Small brands sell new things here. Pay part of the price with the coins you got from swapping.",
    link: { href: "/shop", label: "Visit the Shop" },
    button: "inverse",
    isNew: true,
    art: <Parcel size={158} className="max-sm:scale-[0.62]" />,
  },
  {
    tone: "leaf",
    title: "Or give it away",
    body: "Done with something? Pass it on for free. People say why they need it, and you pick who it goes to.",
    link: { href: "/give-away", label: "Give something away" },
    button: "inverse",
    art: <Gift size={150} className="max-sm:scale-[0.62]" />,
  },
  {
    tone: "sky",
    title: "Say what you're after",
    body: "Post in Community to ask for something, show what you have, or tell people how a swap went. Anyone can read it.",
    link: { href: "/community", label: "Read the posts" },
    button: "inverse",
    isNew: true,
    art: <Crowd />,
  },
];

/** The other parts of the market, each a stall that slides over the last as you scroll. */
export function MarketStalls() {
  return (
    <section aria-labelledby="stalls-heading" className="shell py-12 lg:py-20">
      <h2 id="stalls-heading" className="max-w-[18ch] font-display text-[clamp(1.95rem,4.6vw,3.1rem)] leading-[1.04] text-balance text-ink-violet">
        More stalls to visit
      </h2>
      <div className="stack mt-6 grid gap-5 lg:mt-9">
        {STALLS.map((stall, index) => (
          <article
            key={stall.tone}
            style={{ "--i": index } as CSSProperties}
            className={clsx("wakes relative isolate overflow-hidden rounded-(--radius-panel) bg-(--stall) text-(--stall-ink)", toneClass(stall.tone))}
          >
            <div aria-hidden className="valance !animate-none" style={{ "--stall": "var(--stall-2)", "--stall-2": "#fff" } as CSSProperties} />
            <div className="grid min-h-[21rem] items-center gap-2 px-6 pt-5 pb-7 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:px-10 lg:min-h-[24rem] lg:px-14">
              <div className="flex flex-col items-start">
                {stall.isNew && <span className="mb-3 rounded-md bg-white px-2.5 py-1 text-[13px] font-bold text-ink-violet">New</span>}
                <h3 className="max-w-[15ch] font-display text-[clamp(1.75rem,4vw,3rem)] leading-[1.04] text-balance">{stall.title}</h3>
                <p className="mt-3 max-w-[44ch] text-[1.0625rem] leading-relaxed opacity-95 sm:text-lg">{stall.body}</p>
                <Link href={stall.link.href} className={clsx(buttonStyles(stall.button), "mt-6")}>
                  {stall.link.label}
                </Link>
              </div>
              <div className="grid h-32 place-items-center sm:h-auto">
                <div className="turns">{stall.art}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** A few members standing together, talking. */
export function Crowd({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 190" className={clsx("w-44 sm:w-72", className)}>
      <g transform="translate(70 180) scale(1.05)">
        <Person color="var(--color-rani)" facing={1} />
      </g>
      <g transform="translate(230 180) scale(1.05)">
        <Person color="var(--color-spark)" facing={-1} />
      </g>
      <g transform="translate(150 184) scale(1.25)">
        <Person color="var(--color-marigold)" facing={1} />
      </g>
      <path d="M22 12h78a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10H70l-8 12-6-12H22a10 10 0 0 1-10-10V22a10 10 0 0 1 10-10Z" fill="#fff" />
      <path d="M28 25h62M28 37h38" stroke="var(--color-violet)" strokeWidth="5" strokeLinecap="round" />
      <path d="M206 16h64a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10h-22l-7 11-6-11h-29a10 10 0 0 1-10-10V26a10 10 0 0 1 10-10Z" fill="var(--color-ink-violet)" />
      <path d="M210 33h54" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
