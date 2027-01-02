import Link from "next/link";
import { DeleteAccount } from "@/components/account/delete-account";
import { ContactLink, LegalDocument, Section } from "@/components/legal/legal-document";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/delete-account",
  title: "Delete your Zwyp account",
  description: "How to delete your Zwyp account and data, what is removed, and what we have to keep.",
});

export default function DeleteAccountPage() {
  return (
    <LegalDocument
      title="Delete your Zwyp account"
      dated={false}
      intro="You can delete your Zwyp account yourself, here or in the app. It happens straight away and can't be undone."
    >
      <Section title="Delete it here">
        <DeleteAccount />
      </Section>

      <Section title="Delete it in the app">
        <p>Open your profile, scroll to Account and tap &quot;Delete my account&quot;.</p>
      </Section>

      <Section title="What is deleted">
        <ul>
          <li>Your profile, email address, location, wants and sign-in</li>
          <li>Your items, saved items, Community posts, comments and likes</li>
          <li>Your messages, notifications and coins, which can&apos;t be brought back</li>
          <li>Your shop and its products, if you have one</li>
        </ul>
        <p>Open offers and deals are called off, and the other person&apos;s item goes back up for swap.</p>
        <p>Photos are taken out of Zwyp at once, and deleted from our photo storage within 30 days.</p>
      </Section>

      <Section title="What we keep">
        <ul>
          <li>Deals and ratings stay in the other person&apos;s history, without your name or photo.</li>
          <li>Shop orders and payments, for as long as tax law requires.</li>
          <li>Your messages, for up to 180 days, only if a report about you is still being looked into.</li>
        </ul>
        <p>
          If a Shop order is still on its way, delete your account once it has arrived or been refunded. More in the{" "}
          <Link href="/privacy">privacy policy</Link>.
        </p>
      </Section>

      <Section title="Can't sign in?">
        <p>
          Email <ContactLink /> from the address you used for Zwyp and ask us to delete the account. You can also ask
          us to delete only some of your data. We reply within 30 days.
        </p>
      </Section>
    </LegalDocument>
  );
}
