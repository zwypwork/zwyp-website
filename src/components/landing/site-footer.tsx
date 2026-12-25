import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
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
    ],
  },
  { title: "Swap by kind", links: CATEGORY_GUIDES.map((guide) => ({ href: categoryPath(guide), label: guide.name })), wide: true },
  { title: "Guides", links: ALL_GUIDES.map((guide) => ({ href: guide.path, label: guide.heading })) },
];

/** Footer for public pages: the brand line and a way to every other public page. */
export function SiteFooter() {
  return (
    <footer className="shell pt-10 pb-[max(2rem,env(safe-area-inset-bottom))] text-sm text-muted">
      <div className="grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1.6fr]">
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="font-semibold text-ink">{column.title}</p>
            <ul className={column.wide ? "mt-2 grid grid-cols-2 gap-x-5" : "mt-2"}>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} prefetch={false} className="inline-block py-1.5 underline-offset-4 hover:text-violet hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-8 flex items-center gap-2">
        <LogoMark className="size-6" />
        <span>Zwyp: have, want, swap.</span>
      </p>
    </footer>
  );
}
