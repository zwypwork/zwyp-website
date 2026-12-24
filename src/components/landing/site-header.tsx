import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
import { HeaderActions } from "@/components/landing/session-actions";

const LINKS = [
  { href: "/swap", label: "Swap" },
  { href: "/give-away", label: "Give away" },
  { href: "/how-it-works", label: "How it works" },
];

/** Header for pages anyone can open. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="shell">
        <div className="glass flex h-16 items-center justify-between rounded-[14px] pr-2.5 pl-4 shadow-float ring-1 ring-white/70">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Zwyp home">
            <LogoMark className="size-8" />
            <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <nav aria-label="Main" className="mr-2 hidden items-center gap-1 md:flex">
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-mist hover:text-violet">
                  {link.label}
                </Link>
              ))}
            </nav>
            <HeaderActions />
          </div>
        </div>
      </div>
    </header>
  );
}
