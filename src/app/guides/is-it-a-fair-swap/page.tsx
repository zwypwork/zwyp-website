import Link from "next/link";
import { CompareTable, GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.value;
export const metadata = pageMeta({ ...guide, article: guide });

export default function ValueGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          A swap is fair when both people would do it again. To get a starting point, look up what each item sells for
          second-hand today, adjust for condition, and compare. If they&apos;re within about a fifth of each other, call it even.
        </p>
      }
    >
      <Section title="Work it out in three steps">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li>
            <strong>Find today&apos;s second-hand price.</strong> Search the exact model on a site that sells used things and
            look at several listings. Asking prices run high, so take one from the lower half.
          </li>
          <li>
            <strong>Adjust for condition.</strong> Take something off for wear, missing parts or a repair that&apos;s due. Add a
            little for the box, the bill or time left on a warranty.
          </li>
          <li>
            <strong>Compare the two.</strong> Forget what you paid. The other person is choosing between your item and others
            like it.
          </li>
        </ol>
      </Section>
      <Section title="A worked example">
        <p>Asha has headphones and wants a study lamp. Dev has a lamp and a few novels. The prices here are made up to show the method.</p>
        <CompareTable
          caption="Example of comparing two swaps"
          head={["", "Headphones", "Lamp", "Lamp and two novels"]}
          rows={[
            ["Second-hand price", "₹1,500", "₹900", "₹1,200"],
            ["Condition", "Worn ear pads: minus ₹200", "Like new", "Like new"],
            ["Compare at", "₹1,300", "₹900", "₹1,200"],
          ]}
        />
        <p>The lamp alone is some way short. With two novels it&apos;s close enough, and Asha gets something to read under it.</p>
      </Section>
      <Section title="When the two aren't equal">
        <ul>
          <li>Offer a second, smaller thing. It&apos;s the simplest fix and often clears another shelf.</li>
          <li>Ask for a different item. On Zwyp you can pick something else from what the person has listed.</li>
          <li>Count the effort. If they collect from your door, that&apos;s worth something.</li>
          <li>Let it go. If you never use it and they really will, uneven on paper can still be a good swap.</li>
        </ul>
      </Section>
      <Section title="What the price doesn't tell you">
        <p>
          You&apos;re comparing what each thing is worth to the person receiving it. A pram is worth nothing to someone whose
          children are at school and a great deal to someone expecting. That gap is the whole reason swapping works, so
          don&apos;t turn down a swap you&apos;d enjoy over a few hundred rupees.
        </p>
        <p>
          Ready to try? <Link href="/swap">See what&apos;s up for swap</Link>, or read{" "}
          <Link href={GUIDES.safety.path}>how to meet safely</Link> first.
        </p>
      </Section>
    </GuidePage>
  );
}
