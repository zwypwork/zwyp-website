import Link from "next/link";
import { GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.barter;
export const metadata = pageMeta({ ...guide, article: guide });

export default function BarterGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Barter is exchanging goods or services directly for other goods or services, without using money. If you give a
          neighbour your old cycle and take their study table in return, that&apos;s barter. It&apos;s older than coins, and it
          still works well for things you own but don&apos;t use.
        </p>
      }
    >
      <Section title="Everyday examples of barter">
        <ul>
          <li>Two students exchange the textbooks each has finished with.</li>
          <li>A family swaps a cot their child has outgrown for a children&apos;s cycle.</li>
          <li>Someone trades old clothes for steel vessels with a bartanwala, still a familiar sight on many Indian streets.</li>
          <li>A guitarist gives a keyboard player an amplifier for a microphone.</li>
        </ul>
        <p>
          Barter also survives as tradition. At the Jonbeel Mela, held each year in Assam&apos;s Morigaon district, people from
          the hills and the plains meet to exchange produce such as ginger and turmeric for rice cakes and dried fish.
        </p>
      </Section>
      <Section title="Why money replaced it">
        <p>
          Barter has one famous weakness, which economists call the double coincidence of wants. You have to find someone who
          has what you want and also wants what you have, at the same moment. In a small village that&apos;s hard. Money solved it
          by letting you sell to one person and buy from another.
        </p>
        <p>
          Two smaller problems came with it. Some things can&apos;t be divided, so you can&apos;t trade half a cow for a sack of
          rice. And without prices, every exchange needs its own agreement about what is fair.
        </p>
      </Section>
      <Section title="Why it works again online">
        <p>
          The internet weakens that first problem. Instead of asking ten neighbours, you can show what you have to everyone in
          your city at once. The more people looking, the better the odds that one of them has something you&apos;d like.
        </p>
        <p>
          It also suits used things. Something you&apos;d sell for very little may still be worth a lot to the person who needs
          it, and the same is true of what they have for you. Both of you can end up better off without either of you spending.
        </p>
      </Section>
      <Section title="How to barter online in India">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li>List what you have, with honest photos and its condition.</li>
          <li>Say what you&apos;d like in return, or that you&apos;re open to offers.</li>
          <li>Compare the offers and choose a person, not only an item.</li>
          <li>Agree in chat where to meet, and check the item when you do.</li>
          <li>Swap, and both confirm it&apos;s done.</li>
        </ol>
        <p>
          That&apos;s how it goes on Zwyp. The full walk-through is in <Link href="/how-it-works">how Zwyp works</Link>, or{" "}
          <Link href="/swap">see what people are swapping now</Link>.
        </p>
      </Section>
      <Section title="Barter, swap and exchange: is there a difference?">
        <p>
          Not much. &quot;Barter&quot; is the economic term and covers services too. &quot;Swap&quot; usually means one item for another
          between two people. In Indian shops, &quot;exchange&quot; often means money off a new purchase for your old one, which
          isn&apos;t barter because you still pay.
        </p>
      </Section>
    </GuidePage>
  );
}
