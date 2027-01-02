import Link from "next/link";
import { ContactLink, LegalDocument, Section } from "@/components/legal/legal-document";
import { LEGAL } from "@/lib/config/legal";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/privacy",
  title: "Privacy policy",
  description: "What Zwyp collects, who can see it, and how to have it changed or deleted.",
});

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      intro={
        <p>
          This policy explains what {LEGAL.operator} (&quot;Zwyp&quot;, &quot;we&quot;) collects when you use the
          Zwyp website and app, who can see it, and what you can do about it. Zwyp is a place to swap and give away
          things with people near you, so some of what you share is meant to be seen by other members.
        </p>
      }
    >
      <Section title="What we collect">
        <ul>
          <li>
            <strong>Account details:</strong> your email address and how you sign in (email and password, or
            Google). We never see your password; our sign-in provider stores it in encrypted form.
          </li>
          <li>
            <strong>Profile:</strong> your name, an optional photo and bio, your location as state, city and
            area, and the kinds of things you want.
          </li>
          <li>
            <strong>Listings:</strong> the photos, title, description, category, condition or wanted
            item, and location of things you list.
          </li>
          <li>
            <strong>Deals and messages:</strong> offers and requests you send or receive, their status, and the
            chat messages exchanged in a deal.
          </li>
          <li>
            <strong>Views and saves:</strong> which listings you open and save. Owners see how many people did, never who.
          </li>
          <li>
            <strong>Orders and coins:</strong> what you buy in the Shop, your delivery name, address and phone number, your
            messages with brands, and your coin history.
          </li>
          <li>
            <strong>Community:</strong> the posts, comments and likes you make.
          </li>
          <li>
            <strong>Brand details:</strong> if you sell in the Shop, your contact name, phone, email and GST number.
          </li>
          <li>
            <strong>Ratings, reports and blocks:</strong> ratings and reviews you give or receive, reports you
            make, and members you block.
          </li>
          <li>
            <strong>Technical data:</strong> our sign-in and hosting providers record basic information such as
            IP address, browser type and request times to keep the service working and secure.
          </li>
        </ul>
        <p>
          We only ask for your exact address when you have something delivered from the Shop, and never for your GPS position. We don&apos;t use advertising or tracking
          cookies. Your browser stores a sign-in token so you stay signed in.
        </p>
      </Section>

      <Section title="Who can see it">
        <ul>
          <li>
            <strong>Other signed-in members</strong> can see your profile (name, photo, bio, location, wants),
            your listings, your ratings and reviews, and your count of completed swaps.
          </li>
          <li>
            <strong>The other person in a deal</strong> can see the deal and its chat. No one else can, apart
            from the cases below.
          </li>
          <li>
            <strong>The brand you buy from</strong> can see your name, what you ordered, your messages to them and, for
            delivery, your address and phone number.
          </li>
          <li>
            <strong>Anyone who opens the site</strong>, with or without an account, can see your Community posts and comments,
            with your name and photo.
          </li>
          <li>
            <strong>Zwyp staff</strong> can see orders, reports and the content they point to, and may look at a deal or
            chat when it has been reported or there is a problem with an order, to keep members safe.
          </li>
          <li>
            <strong>Anyone with the link</strong> can open a photo you upload, because photos are served from a
            public image service. Don&apos;t upload photos that show private information.
          </li>
        </ul>
        <p>Your email address and coin balance are never shown to other members.</p>
      </Section>

      <Section title="How we use it">
        <ul>
          <li>To run your account and show your listings to people nearby.</li>
          <li>To pass offers, requests, messages and alerts between you and other members.</li>
          <li>To take payment for orders, get them to you, and handle refunds.</li>
          <li>To give out coins and stop people abusing them.</li>
          <li>To show which listings are popular in your city.</li>
          <li>To work out distance groupings, ratings and swap counts shown on profiles.</li>
          <li>To look into reports, prevent fraud and abuse, and enforce our terms.</li>
          <li>To send emails about your account, such as address verification and password resets.</li>
        </ul>
        <p>We don&apos;t sell your personal data, and we don&apos;t use it for advertising.</p>
      </Section>

      <Section title="Services we rely on">
        <p>We use these providers to run Zwyp. They process data on our behalf and only as needed:</p>
        <ul>
          <li>
            <strong>Google Firebase</strong> for sign-in and the database that holds profiles, listings, deals
            and messages, and for sending notifications to your phone or browser if you turn them on.
          </li>
          <li>
            <strong>Cloudinary</strong> for storing and resizing photos.
          </li>
          <li>
            <strong>Vercel</strong> for hosting the website.
          </li>
          <li>
            <strong>Razorpay</strong> for payments and refunds in the Shop. You give your UPI details to Razorpay, not to us.
          </li>
          <li>
            <strong>Google</strong>, if you choose to sign in with your Google account.
          </li>
        </ul>
        <p>These providers may store data on servers outside India.</p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your data while your account is open. When you delete a listing it is hidden from everyone,
          but we keep a record of it so past deals still make sense to the other person. When you delete your
          account, your profile, listings, posts, messages and coins are removed at once, and your photos leave our
          photo storage within 30 days. Deals and ratings stay in the other person&apos;s history without your name or
          photo. If a report about you is still open, we keep your messages for up to 180 days to look into it.
        </p>
        <p>We keep order and payment records for as long as tax and accounting law requires, even after an account is deleted.</p>
      </Section>

      <Section title="Your choices and rights">
        <ul>
          <li>
            You can change your name, photo, bio, location and wants on your{" "}
            <Link href="/profile/edit">profile</Link> at any time.
          </li>
          <li>You can pause or delete your listings, and block members you don&apos;t want to hear from.</li>
          <li>
            You can <Link href="/delete-account">delete your account</Link> at any time, on the website or in the app.
          </li>
          <li>
            You can ask for a copy of your data, or for corrections, by emailing <ContactLink />. We reply within 30
            days.
          </li>
        </ul>
        <p>
          These rights apply under Indian law, including the Digital Personal Data Protection Act, 2023, and any
          other law that applies to you.
        </p>
      </Section>

      <Section title="Age">
        <p>
          Zwyp is for people aged {LEGAL.minimumAge} and over. If you believe someone younger has an account,
          tell us at <ContactLink /> and we will remove it.
        </p>
      </Section>

      <Section title="Security">
        <p>
          Data travels over encrypted connections, and access rules limit each member to what they are allowed
          to see. No service is perfectly secure, so use a strong password you don&apos;t use elsewhere and tell
          us straight away if you think your account has been misused.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          If we change this policy, we will update the date at the top of this page. If a change affects how we
          use your data, we will tell you in Zwyp before it takes effect.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions or requests about your data: <ContactLink />.
        </p>
      </Section>
    </LegalDocument>
  );
}
