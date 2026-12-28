import Link from "next/link";
import { GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.noMoney;
export const metadata = pageMeta({ ...guide, article: guide });

export default function NoMoneyGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          To exchange things without money, offer something you own to a person who has what you need. List your item, say what
          you&apos;d like for it, compare the offers, then meet and swap. It works best for used things in good condition, with
          someone in your own city.
        </p>
      }
    >
      <Section title="Need something but short of money?">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li>Write down what you need, and what would do instead. &quot;Any wired headphones&quot; finds more matches than one exact model.</li>
          <li>Walk through your home and pick three things that work but haven&apos;t been used this year.</li>
          <li>Choose the one closest in second-hand value to what you need. Our guide to <Link href={GUIDES.value.path}>a fair swap</Link> shows how.</li>
          <li>List it with clear photos, and write what you need as what you&apos;d like in return.</li>
          <li>Look at what others have listed too, and make them an offer. Don&apos;t only wait for replies.</li>
        </ol>
      </Section>
      <Section title="Is there an app for this in India?">
        <p>
          Yes. Zwyp is a free, peer-to-peer barter site that works across India in your phone&apos;s browser. People offer an
          item of theirs for yours, you pick one, and a private chat opens to arrange the meeting. No money passes between you.
          See <Link href="/how-it-works">how Zwyp works</Link>.
        </p>
      </Section>
      <Section title="Swaps that tend to work">
        <ul>
          <li><Link href="/swap/textbooks">Last semester&apos;s books</Link> for next semester&apos;s.</li>
          <li>A <Link href="/swap/electronics">Bluetooth speaker</Link> for headphones.</li>
          <li>A <Link href="/swap/cycles">child&apos;s cycle</Link> for one a size bigger.</li>
          <li>A spare mixer for a <Link href="/swap/furniture">study table</Link>.</li>
          <li>A <Link href="/swap/games-and-consoles">finished game</Link> for one you haven&apos;t played.</li>
        </ul>
      </Section>
      <Section title="What if nobody wants to swap?">
        <ul>
          <li>Leave what you want open, and judge the offers as they come.</li>
          <li>Put two or three small things together to match something bigger.</li>
          <li>Ask in <Link href="/community">Community</Link> for the thing you need, and say what you can offer.</li>
          <li>Look at what people are <Link href="/give-away">giving away free</Link>, and tell them honestly why you need it.</li>
        </ul>
      </Section>
      <Section title="Can you add money to even out a swap?">
        <p>
          Not on Zwyp. Members don&apos;t pay each other, which also removes the most common scam: being asked for a deposit. If
          two things aren&apos;t equal, add another item, or agree that the difference doesn&apos;t matter to you.
        </p>
      </Section>
    </GuidePage>
  );
}
