import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo-mark";
import { Glyph, type GlyphName } from "./object-glyphs";

const STEPS = [
  { title: "Hang up what you have", body: "Add a photo, then say if it's to swap, to give away, or either." },
  { title: "Pick who gets it", body: "People nearby offer something in return. If you're giving it away, they say why they need it. You choose one." },
  { title: "Meet and trade", body: "Agree the details in chat, meet somewhere public, and both confirm. Then rate each other." },
];

/**
 * The three steps of a swap, acted out as you scroll: your tag drops in, offers
 * come up, one stays, and the two change sides. Browsers that can't tie motion
 * to scrolling, and people who prefer less of it, get the steps as a list.
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="how tone-ink bg-(--stall) text-white">
      <div className="how-pin">
        <div className="shell flex h-full flex-col pt-10 pb-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-10 lg:py-10">
          <div>
            <h2 id="how-heading" className="font-display text-[clamp(1.95rem,4.6vw,3.1rem)] leading-[1.04] text-balance">
              How a swap works
            </h2>
            <ol className="how-steps mt-5 grid gap-7 lg:mt-8">
              {STEPS.map((step, index) => (
                <li key={step.title} data-play={`s${index + 1}`}>
                  <h3 className="font-display text-[1.45rem] leading-tight text-marigold sm:text-[1.9rem]">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 max-w-[40ch] text-[1.0625rem] leading-relaxed text-white/90 sm:text-lg">{step.body}</p>
                </li>
              ))}
            </ol>
            <div aria-hidden className="how-stage mt-6 h-1.5 max-w-64 overflow-hidden rounded-full bg-white/20">
              <div data-play="bar" className="h-full origin-left rounded-full bg-marigold" />
            </div>
          </div>
          <div aria-hidden className="how-stage relative min-h-0 flex-1 lg:h-full lg:flex-none [--drop:-24%] [--w:128px] sm:[--w:190px] lg:[--drop:-130%] lg:[--w:224px]">
            <Offer play="left" glyph="lamp" tone="bg-sky" />
            <Offer play="right" glyph="book" tone="bg-rani" />
            <Offer play="theirs" glyph="camera" tone="bg-marigold" label="Theirs" />
            <Offer play="yours" glyph="guitar" tone="bg-spark" label="Yours" />
            <div data-play="done" className="absolute top-1/2 left-1/2 -mt-10 -ml-10 grid size-20 place-items-center rounded-full bg-white lg:-mt-14 lg:-ml-14 lg:size-28">
              <LogoMark className="size-12 lg:size-16" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A big paper tag with one thing on it. */
function Offer({ play, glyph, tone, label }: { play: string; glyph: GlyphName; tone: string; label?: ReactNode }) {
  return (
    <div data-play={play} className="absolute top-1/2 left-1/2 -mt-[calc(var(--w)*0.66)] -ml-[calc(var(--w)/2)] w-(--w)">
      <div className="relative bg-white p-2 pt-8 text-ink-violet [clip-path:polygon(0_24px,24px_0,calc(100%-24px)_0,100%_24px,100%_100%,0_100%)] sm:p-3 sm:pt-10">
        <span className="absolute top-2.5 left-1/2 -ml-2 size-4 rounded-full bg-ink-violet" />
        <span className={`grid aspect-square place-items-center ${tone}`}>
          <Glyph name={glyph} strokeWidth={1.3} className="size-3/5" />
        </span>
        <span className="block pt-2 pb-0.5 text-center font-display text-lg leading-tight sm:text-xl">{label ?? "\u00a0"}</span>
      </div>
    </div>
  );
}
