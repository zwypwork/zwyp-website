import Link from "next/link";
import { ContentPage } from "@/components/content/content-page";
import { ALL_GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/guides",
  title: "Guides to swapping and giving things away",
  description: "Plain guides from Zwyp: what barter is, how to swap with strangers safely, how to value used things, and whether to sell, swap or give away.",
});

export default function GuidesPage() {
  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
      ]}
      heading="Guides to swapping and giving"
      intro={<p>Short, practical answers to what people ask before their first swap.</p>}
    >
      <ul className="mt-10 max-w-[68ch] divide-y divide-line border-y border-line">
        {ALL_GUIDES.map((guide) => (
          <li key={guide.path} className="py-6">
            <h2 className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
              <Link href={guide.path} className="text-ink-violet hover:text-violet">
                {guide.heading}
              </Link>
            </h2>
            <p className="mt-2 leading-[1.7] text-ink/85">{guide.description}</p>
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
