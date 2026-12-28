import Link from "next/link";
import { GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.gifts;
export const metadata = pageMeta({ ...guide, article: guide });

export default function GiftsGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          If the shop will exchange it, do that first. If not, keep one, and swap the duplicates for something your home still needs,
          or give them to someone who&apos;ll use them. Remove name cards, thank the giver for the thought, and don&apos;t swap within
          the same circle of family and friends.
        </p>
      }
    >
      <Section title="Duplicate wedding gifts: what to do">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li>Make one list of everything, with who gave it. You&apos;ll need it for thank-you messages anyway.</li>
          <li>Look for a shop sticker or gift receipt. Many shops exchange unused, boxed items for a limited time, so ask early.</li>
          <li>Keep the one you like best, and leave the rest sealed. An unopened box swaps far more easily.</li>
          <li>List the duplicates one by one: dinner sets, mixers, clocks, bedsheets, lamps.</li>
          <li>Ask for what&apos;s missing. A third dinner set for a <Link href="/swap/furniture">bookshelf or a table lamp</Link> suits both homes.</li>
        </ol>
      </Section>
      <Section title="Is it rude to swap or pass on a gift?">
        <p>
          Most people would rather see a gift used than stored. Be kind about it: thank the giver, don&apos;t post it where
          they&apos;ll see it as a complaint, and don&apos;t offer it to someone who knows them well. Keep anything handmade, engraved or
          passed down in the family.
        </p>
      </Section>
      <Section title="An unused birthday gift">
        <p>
          Swap it while it&apos;s new. A perfume you won&apos;t wear, a second power bank or a book you&apos;ve already read is worth more
          in its box, this month, than in a drawer next year. Say that it&apos;s an unused gift and show the seal in the photo.
          Gift cards and vouchers can&apos;t be listed on Zwyp.
        </p>
      </Section>
      <Section title="An outfit worn only once">
        <p>
          Lehengas, sherwanis and heavy sarees are made for a day and stored for years. Have yours cleaned, write the
          measurements, and exchange it for something for the next wedding. See <Link href="/swap/clothes">swapping clothes</Link>.
        </p>
      </Section>
      <Section title="What not to swap">
        <ul>
          <li>Gold, silver and cash gifts. Take jewellery to a jeweller you trust.</li>
          <li>Food, sweets and hampers with a date on them.</li>
          <li>Anything with someone&apos;s name on it, unless you can remove it.</li>
        </ul>
      </Section>
    </GuidePage>
  );
}
