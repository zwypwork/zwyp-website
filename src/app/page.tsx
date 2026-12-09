import Link from "next/link";
import { ARROW_BOTTOM, ARROW_TOP, LogoMark } from "@/components/brand/logo-mark";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/landing/site-footer";
import { ScrollRise } from "@/components/motion/scroll-rise";
import { ClosingActions, HeaderActions } from "@/components/landing/session-actions";
import { HomeHero } from "@/components/landing/swap-scene";
import { PublicMarket } from "@/components/landing/public-market";

/** Public home page: everything live on Zwyp, open to browse before signing in. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main>
        <HomeHero />

        <section aria-label="Live listings" className="shell pb-10 lg:pb-14">
          <PublicMarket />
        </section>

        <HowItWorks />

        <section className="shell pb-6">
          <ScrollRise className="relative isolate overflow-hidden rounded-[20px] bg-ink-violet px-6 py-12 text-white shadow-lift sm:px-12 lg:py-16">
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
              <div className="mt-8 flex flex-wrap gap-3">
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
      <div className="glass flex h-16 items-center justify-between rounded-[14px] pr-2.5 pl-4 shadow-float ring-1 ring-white/70">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Zwyp home">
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
