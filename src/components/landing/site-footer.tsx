import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
import { LookChoice } from "@/components/ui/look-choice";
import { Lights } from "@/components/season/season";
import { CATEGORY_GUIDES, categoryPath } from "@/lib/content/categories";
import { ALL_GUIDES } from "@/lib/content/guides";

const COLUMNS = [
  {
    title: "Zwyp",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/swap", label: "Swap things" },
      { href: "/give-away", label: "Give things away" },
      { href: "/community", label: "Community" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
      { href: "/delete-account", label: "Delete your account" },
    ],
  },
  { title: "Swap by kind", links: CATEGORY_GUIDES.map((guide) => ({ href: categoryPath(guide), label: guide.name })), wide: true },
  { title: "Guides", links: ALL_GUIDES.map((guide) => ({ href: guide.path, label: guide.name })) },
];

/** Footer for public pages: the brand line and a way to every other public page. */
export function SiteFooter() {
  return (
    <footer className="bg-ink-violet pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-[15px] text-white/85 lg:pb-8">
      <Lights />
      <div className="shell pt-10">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1.6fr]">
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="font-display text-lg text-white">{column.title}</p>
            <ul className={column.wide ? "mt-2 grid grid-cols-2 gap-x-5" : "mt-2"}>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={false} className="inline-block py-1.5 underline-offset-4 hover:text-white hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mt-9 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <p className="flex items-center gap-2.5 font-semibold text-white">
          <LogoMark className="size-6" />
          <span>Zwyp: have, want, swap.</span>
        </p>
        <div data-theme="dark" className="flex items-center gap-3">
          <span aria-hidden className="font-semibold text-white">Theme</span>
          <LookChoice />
        </div>
      </div>
      </div>
    </footer>
  );
}
