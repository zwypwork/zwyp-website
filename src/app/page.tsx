import Link from "next/link";
import { ARROW_BOTTOM, ARROW_TOP, LogoMark } from "@/components/brand/logo-mark";
import { HeroObjects } from "@/components/landing/hero-objects";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ItemShelf } from "@/components/landing/item-shelf";
import { SiteFooter } from "@/components/landing/site-footer";
import { ScrollRecede, ScrollRise } from "@/components/motion/scroll-rise";
import { ClosingActions, HeaderActions, HeroActions } from "@/components/landing/session-actions";
import { SwapRibbon } from "@/components/landing/swap-ribbon";
import { SwapStage } from "@/components/landing/swap-stage";

/** Public home page. Members see links back into their account instead of sign-up prompts. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="relative isolate">
          <HeroObjects />
          <ScrollRecede className="shell grid items-center gap-14 pt-10 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:pt-20 lg:pb-24">
            <div className="max-w-2xl">
              <h1 className="font-display text-[clamp(2.9rem,8vw,5.6rem)] leading-[0.98] tracking-[-0.02em] text-ink-violet text-balance">
                Swap what you have for what you want.
              </h1>
              <p className="mt-7 max-w-[46ch] text-lg leading-relaxed text-muted text-pretty sm:text-xl">
                Zwyp finds people nearby who want the things you&apos;re done with and have the things you&apos;re
                after. Swap one thing for another, or buy it outright.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <HeroActions />
              </div>
            </div>
            <div className="surface rounded-[36px] p-5 ring-1 ring-white sm:p-8">
              <SwapStage />
            </div>
          </ScrollRecede>
        </section>

        <SwapRibbon />

        <section aria-labelledby="shelf-heading" className="shell py-16 lg:py-24">
          <ScrollRise className="surface rounded-[36px] p-5 ring-1 ring-white sm:p-10 lg:p-14">
            <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <h2 id="shelf-heading" className="max-w-xl font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[1.05] text-ink-violet">
                The kind of things people swap
              </h2>
              <p className="max-w-md text-lg leading-relaxed text-muted">
                Everyday things that still have plenty of life in them, from the guitar you stopped playing to the
                chair that no longer fits the room.
              </p>
            </div>
            <ItemShelf />
          </ScrollRise>
        </section>

        <HowItWorks />

        <section className="shell pb-6">
          <ScrollRise className="relative isolate overflow-hidden rounded-[36px] bg-ink-violet px-6 py-16 text-white shadow-lift sm:px-14 lg:py-24">
            <div
              aria-hidden
              className="absolute inset-0 -z-10 opacity-90"
              style={{ backgroundImage: "url(/field/field-night.svg)", backgroundSize: "520px 520px" }}
            />
            <div aria-hidden className="absolute -top-32 -left-24 -z-10 size-[28rem] rounded-full bg-spark/50 blur-3xl" />
            <LogoArrows />
            <div className="relative max-w-2xl">
              <h2 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] text-balance">
                That thing in your cupboard is on someone&apos;s wish list.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-lilac">
                Set up your profile in a couple of minutes and tell us what you&apos;re after.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <ClosingActions />
              </div>
            </div>
          </ScrollRise>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="shell">
      <div className="glass flex h-16 items-center justify-between rounded-[22px] pr-2.5 pl-4 shadow-float ring-1 ring-white/70">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="Zwyp home">
          <LogoMark className="size-8" />
          <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <HeaderActions />
        </nav>
      </div>
      </div>
    </header>
  );
}

/** Oversized logo arrows bleeding off the closing panel. */
function LogoArrows() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      className="pointer-events-none absolute -right-28 -bottom-32 -z-10 size-[440px] text-violet/70 sm:-right-20 lg:size-[640px]"
    >
      <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d={ARROW_TOP} />
        <path d={ARROW_BOTTOM} />
      </g>
    </svg>
  );
}
