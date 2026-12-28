import Link from "next/link";
import { Valance } from "@/components/brand/stall";
import { CategoryLinks } from "@/components/content/category-links";
import { Questions } from "@/components/content/content-page";
import { JsonLd } from "@/components/content/json-ld";
import { HowItWorks } from "@/components/landing/how-it-works";
import { MarketStalls } from "@/components/landing/market-stalls";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { ClosingActions } from "@/components/landing/session-actions";
import { HomeHero } from "@/components/landing/swap-scene";
import { PublicMarket } from "@/components/landing/public-market";
import { YearTurn } from "@/components/season/year-turn";
import { GUIDES } from "@/lib/content/guides";
import { newestListings } from "@/lib/server/public-listings";
import { SITE_DESCRIPTION, pageMeta } from "@/lib/seo/site";
import { siteData } from "@/lib/seo/structured-data";

export const metadata = pageMeta({
  path: "/",
  title: "Zwyp: barter app in India to swap items online, free",
  wholeTitle: true,
  description: SITE_DESCRIPTION,
});

const linkStyle = "font-semibold text-link underline-offset-4 hover:underline";

const QUESTIONS = [
  {
    q: "Is there a barter app in India?",
    a: "Yes. Zwyp is a free barter app for all of India. You list something you own, people nearby offer something of theirs, and you swap in person. It's a website that opens like an app on your phone, at zwyp.in, so there's nothing to download.",
  },
  {
    q: "What is Zwyp?",
    a: (
      <>
        A place to exchange things you no longer use for things you want, directly with another person, or to give them away. See{" "}
        <Link href="/how-it-works" className={linkStyle}>
          how Zwyp works
        </Link>
        . New to the idea? Read{" "}
        <Link href={GUIDES.barter.path} className={linkStyle}>
          what barter is
        </Link>
        .
      </>
    ),
  },
  {
    q: "How can I exchange things without money?",
    a: (
      <>
        List what you have, say what you need, and swap directly with someone who has it. Our guide to{" "}
        <Link href={GUIDES.noMoney.path} className={linkStyle}>
          exchanging without money
        </Link>{" "}
        shows how to find a match.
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
export default async function HomePage() {
  const newest = await newestListings();
  return (
    <>
      <JsonLd data={siteData()} />
      <SiteHeader />

      <main>
        <HomeHero items={newest} />

        <section id="items" aria-label="Live listings" className="shell scroll-mt-20 pt-3 pb-12 lg:pb-20">
          <PublicMarket initial={newest} />
        </section>

        <YearTurn />
        <HowItWorks />
        <MarketStalls />

        <div className="shell pb-14 *:first:mt-0">
          <CategoryLinks title="What would you like to swap?" />
          <Questions items={QUESTIONS} title="Before you start" />
        </div>

        <section className="tone-violet bg-(--stall) text-white">
          <Valance className="[--stall-2:var(--color-marigold)] [--stall:var(--color-card)]" />
          <div className="shell pt-10 pb-14 lg:pt-14 lg:pb-20">
            <h2 className="max-w-[17ch] font-display text-[clamp(2.2rem,6.4vw,5rem)] leading-[1] tracking-[-0.015em] text-balance">
              That thing in your cupboard is on someone&apos;s wish list.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-white/90">Join in a minute and list the first thing you&apos;re done with.</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <ClosingActions />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
