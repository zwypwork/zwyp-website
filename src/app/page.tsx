import Link from "next/link";
import { ARROW_BOTTOM, ARROW_TOP, LogoMark } from "@/components/brand/logo-mark";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/landing/site-footer";
import { ScrollRise } from "@/components/motion/scroll-rise";
import { ClosingActions, HeaderActions, HeroActions } from "@/components/landing/session-actions";
import { PublicMarket } from "@/components/landing/public-market";

/** Public home page: everything live on Zwyp, open to browse before signing in. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="shell pt-8 pb-8 sm:pt-12 sm:pb-10 lg:pt-14">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <h1 className="max-w-[14ch] font-display text-[clamp(2.6rem,6.4vw,4.9rem)] leading-[0.98] tracking-[-0.02em] text-ink-violet text-balance">
              Swap what you have for what you want.
            </h1>
            <div className="flex max-w-[44ch] flex-col gap-6 lg:pb-2">
              <p className="text-lg leading-relaxed text-muted text-pretty">
                Zwyp connects you with people who want the things you&apos;re done with and have the things you&apos;re
                after. Swap one thing for another, or buy it outright.
              </p>
              <div className="flex flex-wrap gap-3">
                <HeroActions />
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Live listings" className="shell pb-20 lg:pb-28">
          <PublicMarket />
        </section>

        <HowItWorks />

        <section className="shell pb-6">
          <ScrollRise className="relative isolate overflow-hidden rounded-[36px] bg-ink-violet px-6 py-16 text-white shadow-lift sm:px-14 lg:py-24">
            <div
              aria-hidden
              className="bg-dots-night absolute inset-0 -z-10"
            />
            <div aria-hidden className="absolute -top-32 -left-24 -z-10 size-[28rem] rounded-full bg-spark/50 blur-3xl" />
            <LogoArrows />
            <div className="relative max-w-2xl">
              <h2 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.05] text-balance">
                That thing in your cupboard is on someone&apos;s wish list.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-lilac">
                Join in a minute and list the first thing you&apos;re done with.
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
