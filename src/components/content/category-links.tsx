import Link from "next/link";
import { CATEGORY_GUIDES, categoryPath } from "@/lib/content/categories";

/** Links to the page for each kind of thing, leaving out the one you're on. */
export function CategoryLinks({ except, title }: { except?: string; title: string }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-[clamp(1.5rem,3.4vw,2.2rem)] leading-tight text-heading">{title}</h2>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {CATEGORY_GUIDES.filter((guide) => guide.slug !== except).map((guide) => (
          <li key={guide.slug}>
            <Link
              href={categoryPath(guide)}
              prefetch={false}
              className="swap-tag [--tag-bg:var(--color-card)] transition-[transform,background-color] duration-300 ease-(--ease-settle) hover:rotate-3 hover:[--tag-bg:var(--color-marigold)] hover:[--tag-fg:var(--color-ink-violet)]"
            >
              {guide.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
