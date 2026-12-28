import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryLinks } from "@/components/content/category-links";
import { ContentPage, Questions } from "@/components/content/content-page";
import { ListItemLink } from "@/components/content/list-item-link";
import { LiveItems } from "@/components/content/live-items";
import { Section } from "@/components/legal/legal-document";
import { buttonStyles } from "@/components/ui/button-styles";
import { CATEGORY_GUIDES, categoryPath, findCategory, fits } from "@/lib/content/categories";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";
import { publicListings } from "@/lib/server/public-listings";

export function generateStaticParams() {
  return CATEGORY_GUIDES.map((guide) => ({ category: guide.slug }));
}

export async function generateMetadata({ params }: PageProps<"/swap/[category]">): Promise<Metadata> {
  const guide = findCategory((await params).category);
  if (!guide) notFound();
  return pageMeta({ path: categoryPath(guide), title: guide.title, description: guide.description });
}

export default async function SwapCategoryPage({ params }: PageProps<"/swap/[category]">) {
  const guide = findCategory((await params).category);
  if (!guide) notFound();
  const items = (await publicListings()).filter((item) => fits(guide, item)).slice(0, 12);

  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Swap", path: "/swap" },
        { name: guide.name, path: categoryPath(guide) },
      ]}
      heading={guide.heading}
      intro={<p>{guide.intro}</p>}
      aside={
        <div className="flex flex-wrap gap-3">
          <ListItemLink />
          <Link href="/" className={buttonStyles("secondary")}>
            See everything on Zwyp
          </Link>
        </div>
      }
    >
      <LiveItems items={items} title={`${guide.name} on Zwyp right now`} />

      <div className="grid gap-x-14 lg:grid-cols-2">
        <Section title="What swaps well">
          <ul>
            {guide.swapsWell.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </Section>
        <Section title={guide.check.title}>
          <ul>
            {guide.check.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </Section>
      </div>

      <div className="max-w-[68ch]">
        {guide.more?.map((part) => (
          <Section key={part.title} title={part.title}>
            {part.text && <p>{part.text}</p>}
            {part.points && (
              <ul>
                {part.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </Section>
        ))}
        <Section title="What counts as a fair swap">
          <p>{guide.fair}</p>
          <p>
            Read more in <Link href={GUIDES.value.path}>how to value what you have</Link>, and{" "}
            <Link href={GUIDES.safety.path}>how to swap safely</Link> before you meet.
          </p>
        </Section>
      </div>

      <Questions items={guide.questions} />
      {guide.guides && (
        <nav aria-label="Guides" className="mt-14">
          <h2 className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">Worth reading</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {guide.guides.map((other) => (
              <li key={other.path}>
                <Link href={other.path} className="font-semibold text-violet underline-offset-4 hover:underline">
                  {other.heading}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <CategoryLinks except={guide.slug} title="Other things people swap" />
    </ContentPage>
  );
}
