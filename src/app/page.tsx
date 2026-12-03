import Link from "next/link";
import { ARROW_BOTTOM, ARROW_TOP, LogoMark } from "@/components/brand/logo-mark";
import { Icon, type IconName } from "@/components/icons/icon";
import { ItemShelf } from "@/components/landing/item-shelf";
import { ClosingActions, HeaderActions, HeroActions } from "@/components/landing/session-actions";
import { SwapStage } from "@/components/landing/swap-stage";

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "tag",
    title: "Put up what you have",
    body: "Add a photo, say what it is, and list what you'd take for it.",
  },
  {
    icon: "swap",
    title: "Find your match",
    body: "See people nearby who want your thing and have something on your list.",
  },
  {
    icon: "check",
    title: "Meet and swap",
    body: "Agree the details in chat, meet up, and both confirm the swap. No money changes hands.",
  },
];

/** Public home page. Members see links back into their account instead of sign-up prompts. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-8 pb-20 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:pt-16 lg:pb-28">
          <div className="max-w-xl">
            <h1 className="font-display text-[clamp(2.6rem,8vw,4.6rem)] leading-[1.04] tracking-[-0.015em] text-ink-violet text-balance">
              Swap what you have for what you want.
            </h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-muted text-pretty">
              Zwyp finds people nearby who want the things you&apos;re done with and have the things you&apos;re
              after. No money changes hands.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <HeroActions />
            </div>
          </div>
          <SwapStage />
        </section>

        <section aria-labelledby="shelf-heading" className="border-t border-line/70 bg-white/60">
          <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <div className="mb-12 max-w-2xl">
              <h2 id="shelf-heading" className="font-display text-[clamp(2rem,5vw,3rem)] leading-tight text-ink-violet">
                The kind of things people swap
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                Everyday things that still have plenty of life in them, from the guitar you stopped playing to
                the chair that no longer fits the room.
              </p>
            </div>
            <ItemShelf />
          </div>
        </section>

        <section aria-labelledby="how-heading" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
          <h2 id="how-heading" className="font-display text-[clamp(2rem,5vw,3rem)] leading-tight text-ink-violet">
            How a swap works
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-2xl bg-mist text-violet">
                    <Icon name={step.icon} className="size-6" />
                  </span>
                  <span className="font-display text-2xl text-lilac" aria-hidden>
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-3 pb-3 sm:px-5 sm:pb-5">
          <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-(--radius-panel) bg-ink-violet px-6 py-16 text-white sm:px-12 lg:py-20">
            <LogoArrows />
            <div className="relative max-w-xl">
              <h2 className="font-display text-[clamp(2rem,5vw,3.2rem)] leading-[1.1] text-balance">
                That thing in your cupboard is on someone&apos;s wish list.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-lilac">
                Set up your profile in a couple of minutes and tell us what you&apos;re after.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <ClosingActions />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-muted sm:px-8">
        <span className="flex items-center gap-2">
          <LogoMark className="size-6" />
          <span>Zwyp: have, want, swap.</span>
        </span>
        <span>
          Item photos from{" "}
          <a href="https://unsplash.com" className="underline decoration-line underline-offset-4 hover:text-violet">
            Unsplash
          </a>
        </span>
      </footer>
    </>
  );
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:h-18 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl" aria-label="Zwyp home">
          <LogoMark className="size-8" />
          <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <HeaderActions />
        </nav>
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
      className="pointer-events-none absolute -right-28 -bottom-32 size-[440px] text-violet/80 sm:-right-20 lg:size-[600px]"
    >
      <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d={ARROW_TOP} />
        <path d={ARROW_BOTTOM} />
      </g>
    </svg>
  );
}
