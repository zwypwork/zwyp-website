import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink, LegalDocument, Section } from "@/components/legal/legal-document";
import { LEGAL } from "@/lib/config/legal";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for listing, swapping and giving things away on Zwyp.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of service"
      intro={
        <p>
          These terms are an agreement between you and {LEGAL.operator} (&quot;Zwyp&quot;, &quot;we&quot;) for
          using the Zwyp website and app. By creating an account you accept them. Please read them together with
          our <Link href="/privacy" className="font-semibold text-violet underline-offset-4 hover:underline">privacy policy</Link>.
        </p>
      }
    >
      <Section title="What Zwyp is">
        <p>
          Zwyp helps people find each other to swap or give away things they own. We provide the listings,
          responses, chat and ratings. The swap or give-away itself is an agreement between the two members. Zwyp is not a party
          to it, does not own, inspect or hold any item, and does not handle payments.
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
          You can report a listing or member from their page. We may remove content, cancel open deals, or
          suspend or close accounts that break these terms or put other members at risk, with or without notice.
          You can stop using Zwyp at any time and ask us to delete your account at <ContactLink />.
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
          dealings between members, or for indirect losses. Nothing in these terms limits rights you have under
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
