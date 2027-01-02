import Link from "next/link";
import { ContactLink, LegalDocument, Section } from "@/components/legal/legal-document";
import { LEGAL } from "@/lib/config/legal";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/terms",
  title: "Terms of service",
  description: "The rules for swapping, giving things away and shopping on Zwyp.",
});

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      intro={
        <p>
          These terms are an agreement between you and {LEGAL.operator} (&quot;Zwyp&quot;, &quot;we&quot;) for
          using the Zwyp website and app. By creating an account you accept them. Please read them together with
          our <Link href="/privacy" className="font-semibold text-link underline-offset-4 hover:underline">privacy policy</Link>.
        </p>
      }
    >
      <Section title="What Zwyp is">
        <p>
          Zwyp helps people find each other to swap or give away things they own. We provide the listings,
          responses, chat and ratings. The swap or give-away itself is an agreement between the two members. Zwyp is not a party
          to it, does not own, inspect or hold any item, and does not handle payments between members.
        </p>
        <p>
          Zwyp also has a Shop where brands sell new things. There you buy from the brand, not from Zwyp. We run the
          Shop, check brands before they can sell, and pass your payment to them through a payment company.
        </p>
      </Section>

      <Section title="Your account">
        <ul>
          <li>You must be at least {LEGAL.minimumAge} years old and able to enter a binding agreement.</li>
          <li>Use your real name and keep your details accurate. Keep one account per person.</li>
          <li>Keep your sign-in details private. You are responsible for what happens under your account.</li>
        </ul>
      </Section>

      <Section title="Listing items">
        <ul>
          <li>Only list things you own and have the right to swap or give away.</li>
          <li>
            Describe them honestly, including their condition, and use your own photos of the actual item.
          </li>
          <li>Keep listings up to date. Pause or delete a listing once it is no longer available.</li>
        </ul>
        <p>You must not list:</p>
        <ul>
          <li>anything illegal to own, swap or give away in India, or stolen, counterfeit or recalled goods;</li>
          <li>weapons, ammunition, explosives, or hazardous materials;</li>
          <li>drugs, medicines, alcohol, tobacco or vaping products;</li>
          <li>live animals, or adult content;</li>
          <li>
            government documents, financial products, gift cards, tickets for resale above face value, or
            anyone&apos;s personal data;
          </li>
          <li>services, jobs, or anything that is not a physical item you own.</li>
        </ul>
      </Section>

      <Section title="Responses and deals">
        <ul>
          <li>
            A response to a listing, with or without an item in return, is an invitation and not a binding
            contract. The owner is free to pick anyone or no one and, for swaps, to ask for a different item.
            Responses that get no answer close after 48 hours.
          </li>
          <li>
            When the owner picks someone, the items are reserved and hidden from others while you arrange the
            meet-up in chat. Either side can cancel before both confirm, which puts the items back on the feed.
          </li>
          <li>
            Members don&apos;t sell to each other on Zwyp. Never ask for money for an item listed to give away. If
            two items in a swap are not equal in value, any add-on is agreed between the two of you in chat; Zwyp
            does not collect or refund it, and is not responsible for it.
          </li>
          <li>
            Both of you confirm after the handover. Only do this once you have the item and are
            satisfied with it.
          </li>
          <li>Inspect items before you hand anything over. All items are offered as they are.</li>
        </ul>
      </Section>

      <Section title="Buying in the Shop">
        <ul>
          <li>Your order is a contract between you and the brand. The brand is responsible for the product, delivery, returns and any warranty.</li>
          <li>You pay by UPI through Razorpay. Zwyp never sees your bank or UPI details.</li>
          <li>We hold the item for 15 minutes while you pay. If the payment doesn&apos;t arrive in time, the order is dropped and any coins go back to you.</li>
          <li>You can cancel for a full refund until the brand starts packing. After that, the return policy on the product page applies.</li>
          <li>Refunds go back the way you paid, usually within 5 to 7 working days. Coins used on the order come back too.</li>
          <li>If the brand doesn&apos;t sort out a problem, report it from the order page. We may cancel the order and refund you.</li>
        </ul>
      </Section>

      <Section title="Selling in the Shop">
        <ul>
          <li>Only brands we have approved can sell. We may turn down, suspend or remove a brand or product.</li>
          <li>You must have the right to sell what you list, follow the laws that apply to it, including tax, labelling and consumer law, and describe it honestly.</li>
          <li>Send orders promptly, keep to your return policy, and use a shopper&apos;s address and phone number only for their order.</li>
          <li>Zwyp keeps a commission on each sale. The discount shoppers get for coins comes out of your share, up to the limit you set on each product.</li>
          <li>Your share is paid to your own Razorpay account. If an order is refunded, your share of it is taken back.</li>
        </ul>
      </Section>

      <Section title="Zwyp Coins">
        <ul>
          <li>You can win coins when both people confirm a swap. Give-aways don&apos;t earn coins, and there are limits on how often you can earn.</li>
          <li>
            Each scratch card holds a random whole number of coins between the lowest and highest amounts shown on your coins
            page, and every amount is equally likely. You never pay for a card.
          </li>
          <li>Coins are a reward, not money. They can&apos;t be bought, sold, given to someone else or turned into cash.</li>
          <li>You can use them to feature a listing or to pay less in the Shop. Coins you don&apos;t use expire; the date is on your coins page.</li>
          <li>We may change how coins are earned and what they are worth, and take back coins earned through fake swaps or other abuse.</li>
        </ul>
      </Section>

      <Section title="Community">
        <p>
          You can post in your own words and photos, and add items you have listed. Anyone can see posts and comments, even
          without an account, so leave out phone numbers, addresses and anything private. Don&apos;t sell, advertise or post the same thing
          again and again. We may remove anything that breaks these terms.
        </p>
      </Section>

      <Section title="Meeting safely">
        <p>
          Meet in a busy public place during the day, bring someone with you if you can, and check the item
          before you hand anything over. Keep your conversation in Zwyp&apos;s chat so there is a record if something
          goes wrong. If something feels off, walk away and report the member.
        </p>
      </Section>

      <Section title="How to behave">
        <ul>
          <li>Be honest and respectful in chat, offers and reviews.</li>
          <li>Rate people fairly, based only on the deal you had with them.</li>
          <li>Don&apos;t harass, threaten, scam or spam anyone, or ask people for money.</li>
          <li>
            Don&apos;t try to get around our access rules, collect other members&apos; data, or interfere with
            how Zwyp works.
          </li>
        </ul>
      </Section>

      <Section title="Your content">
        <p>
          You keep ownership of the photos and text you post. You give Zwyp a non-exclusive, royalty-free licence
          to store, resize and show that content in order to run the service, for as long as it is on Zwyp. You
          confirm you have the right to post it.
        </p>
      </Section>

      <Section title="Reports, removals and suspension">
        <p>
          You can report a listing, member, product, brand, order, post or comment from its page. We may remove content, cancel open deals, or
          suspend or close accounts that break these terms or put other members at risk, with or without notice.
          You can stop using Zwyp at any time and <Link href="/delete-account">delete your account</Link>.
        </p>
      </Section>

      <Section title="Disputes between members">
        <p>
          If a deal goes wrong, try to sort it out with the other member first. You can use &quot;Raise an
          issue&quot; on the deal or report the member, and we will look at what was shared on Zwyp. We may help,
          but we are not obliged to settle disputes between members and cannot force anyone to return an item or
          money.
        </p>
      </Section>

      <Section title="Our responsibility">
        <p>
          Zwyp is provided as it is. We work to keep it available and accurate, but we don&apos;t guarantee that
          it will always work, that listings are accurate, or that members will do what they agreed. To the
          extent the law allows, we are not liable for any loss arising from items, meet-ups, payments or other
          dealings between members or between members and brands, or for indirect losses. Nothing in these terms limits rights you have under
          Indian consumer law that cannot be limited.
        </p>
      </Section>

      <Section title="Changes to these terms">
        <p>
          We may update these terms as Zwyp grows. We will change the date at the top of this page and, for
          significant changes, tell you in Zwyp before they take effect. If you keep using Zwyp after that, the
          new terms apply.
        </p>
      </Section>

      <Section title="Law and contact">
        <p>
          These terms are governed by the laws of India. Questions about them: <ContactLink />.
        </p>
      </Section>
    </LegalDocument>
  );
}
