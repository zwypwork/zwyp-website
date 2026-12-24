import Link from "next/link";
import { ARROW_BOTTOM, ARROW_TOP } from "@/components/brand/logo-mark";
import { CategoryLinks } from "@/components/content/category-links";
import { Questions } from "@/components/content/content-page";
import { JsonLd } from "@/components/content/json-ld";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { ScrollRise } from "@/components/motion/scroll-rise";
import { ClosingActions } from "@/components/landing/session-actions";
import { HomeHero } from "@/components/landing/swap-scene";
import { PublicMarket } from "@/components/landing/public-market";
import { GUIDES } from "@/lib/content/guides";
import { SITE_DESCRIPTION, pageMeta } from "@/lib/seo/site";
import { siteData } from "@/lib/seo/structured-data";

export const metadata = pageMeta({
  path: "/",
  title: "Zwyp: barter app to swap items online in India",
  wholeTitle: true,
  description: SITE_DESCRIPTION,
});

const linkStyle = "font-semibold text-violet underline-offset-4 hover:underline";

const QUESTIONS = [
  {
    q: "What is Zwyp?",
    a: (
      <>
        Zwyp is a barter app for India. You exchange things you no longer use for things you want, directly with another person,
        or give them away. New to the idea? Read{" "}
        <Link href={GUIDES.barter.path} className={linkStyle}>
          what barter is
        </Link>
        .
      </>
    ),
  },
  {
    q: "Is it free?",
    a: "Yes. Joining, listing, swapping and giving away cost nothing, and members don't pay each other.",
  },
  {
    q: "How do we exchange the items?",
    a: "In person. You agree a public place in chat, check each other's things, swap, and both confirm. Zwyp doesn't deliver.",
  },
  {
    q: "Is it safe to swap with someone I don't know?",
    a: (
      <>
        You can see their ratings, chat only opens with the person you pick, and you never share your address. Our{" "}
        <Link href={GUIDES.safety.path} className={linkStyle}>
          safety guide
        </Link>{" "}
        covers the rest.
      </>
    ),
  },
];

/** Public home page: everything live on Zwyp, open to browse before signing in. */
export default function HomePage() {
  return (
    <>
      <JsonLd data={siteData()} />
      <SiteHeader />

      <main>
        <HomeHero />

        <section aria-label="Live listings" className="shell pb-10 lg:pb-14">
          <PublicMarket />
        </section>

        <HowItWorks />

        <div className="shell pb-14">
          <CategoryLinks title="What would you like to swap?" />
          <Questions items={QUESTIONS} title="Before you start" />
        </div>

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
