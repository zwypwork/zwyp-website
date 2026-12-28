import Link from "next/link";
import { CompareTable, GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.options;
export const metadata = pageMeta({ ...guide, article: guide });

export default function OptionsGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Sell it if you need the cash and it&apos;s worth the haggling. Swap it if there&apos;s something you&apos;d rather have. Give
          it away if you want it gone this week and used by someone. Recycle it if it&apos;s broken.
        </p>
      }
    >
      <Section title="The choices side by side">
        <CompareTable
          caption="Ways to pass on things you don't use"
          head={["", "What you get", "Effort", "Best for"]}
          rows={[
            ["Sell on a classifieds site", "Cash, usually after bargaining", "High: calls, offers and no-shows", "Costly things in demand"],
            ["Sell to a buyback company", "Less cash, but quickly", "Low", "Recent phones and laptops"],
            ["Swap with someone", "Something you'll use", "Medium: finding a match", "Good things with a low resale price"],
            ["Give to someone nearby", "Space, and a thank you", "Low: they collect", "Furniture, baby things, books"],
            ["Donate to an NGO", "Space, sometimes a pickup", "Low to medium", "Larger amounts of clothes or kitchenware"],
            ["Recycle", "Safe disposal", "Low", "Broken electronics, batteries, torn clothes"],
          ]}
        />
      </Section>
      <Section title="What are some alternatives to OLX for exchanging items?">
        <p>It depends on whether you want cash, another item, or just the space.</p>
        <ul>
          <li><strong>To swap for another item:</strong> <Link href="/">Zwyp</Link>, which is ours. People offer things instead of money, and it&apos;s free.</li>
          <li><strong>To sell nearby:</strong> Facebook Marketplace and Quikr work much like OLX, so expect the same bargaining.</li>
          <li><strong>To pass on used books:</strong> BookMandee lists second-hand books to sell or donate. To exchange them, see <Link href="/swap/textbooks">swapping textbooks</Link>.</li>
          <li><strong>To hand things to people you half know:</strong> your apartment, office or college group chat. There are fewer people, but more trust.</li>
        </ul>
      </Section>
      <Section title="Can't sell your old items online?">
        <ul>
          <li>Retake the main photo in daylight, with nothing else in the frame.</li>
          <li>Put the brand, model, size and age in the title. That&apos;s what people type in.</li>
          <li>Look at what the same thing is listed for today, and go a little under it.</li>
          <li>If nobody has replied in two weeks, cash probably isn&apos;t coming. Offer it as a swap, or give it away.</li>
        </ul>
      </Section>
      <Section title="Too many lowball offers?">
        <p>
          Write your lowest price before you list, and answer anything under it with one polite line. If every offer is far below
          what the thing is worth to you, swapping changes the question: instead of &quot;how much less will you take?&quot;,
          it becomes &quot;would you rather have this?&quot;
        </p>
      </Section>
      <Section title="When selling makes sense">
        <p>
          Sites such as OLX and Facebook Marketplace reach a lot of buyers, so they suit cars, new-looking phones and
          anything with a strong resale price. Expect to bargain. For a phone or laptop you want gone today, a buyback company
          will usually pay less but settle it in one visit.
        </p>
      </Section>
      <Section title="When swapping beats selling">
        <p>
          Many good things sell for very little: a jacket, a mixer, last year&apos;s games. Selling one, then buying what you
          want at full price, leaves you worse off than trading directly with someone who has it. Swapping also ends the
          bargaining over money, because there isn&apos;t any.
        </p>
        <p>
          The catch is that it takes a match. You&apos;ll find one sooner if you&apos;re open about what you&apos;d accept. On Zwyp you
          can <Link href="/swap">list something to swap</Link> and leave what you want open.
        </p>
      </Section>
      <Section title="When giving it away is better">
        <p>
          If you&apos;re moving out on Sunday, a wardrobe that sells next month is no help. People collect free things quickly,
          and you decide who gets it. See <Link href="/give-away">how to give things away</Link>.
        </p>
      </Section>
      <Section title="What never to pass on">
        <ul>
          <li>Swollen or leaking batteries. Take them to an authorised e-waste collection point.</li>
          <li>Helmets and car seats that have been in a crash.</li>
          <li>Medicines, and food past its date.</li>
          <li>Any phone or laptop you haven&apos;t signed out of and erased.</li>
        </ul>
      </Section>
      <Section title="Can you do more than one?">
        <p>
          Yes, and it often works best. Swap the things you&apos;d like something for, give away what&apos;s bulky, and recycle the
          rest. On Zwyp, choosing &quot;Either&quot; on a listing invites both swaps and people who&apos;d like it free.
        </p>
      </Section>
    </GuidePage>
  );
}
