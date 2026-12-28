import Link from "next/link";
import { GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.safety;
export const metadata = pageMeta({ ...guide, article: guide });

export default function SafetyGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          It can be, if you meet in a busy public place in daylight, check the item before you hand yours over, and never send
          money or an OTP to anyone. No site can promise that every stranger is honest, so these habits matter.
        </p>
      }
    >
      <Section title="Before you agree">
        <ul>
          <li>Read their profile and ratings, and look at what else they&apos;ve listed.</li>
          <li>Ask for a photo of something specific, such as the back of the device or a page number. Someone who has the item can send it in a minute.</li>
          <li>Keep the conversation in Zwyp&apos;s chat. If someone pushes you to another app straight away, ask yourself why.</li>
          <li>Don&apos;t share your home address, ID, bank details or any code sent to your phone. A swap needs none of them.</li>
        </ul>
      </Section>
      <Section title="Where and when to meet">
        <ul>
          <li>A cafe, a mall entrance, a metro station or an apartment lobby with a guard all work well.</li>
          <li>Go in the day, and tell someone where you&apos;ll be. Take a friend for anything expensive.</li>
          <li>For electronics, choose somewhere with a power socket and phone signal.</li>
          <li>For furniture that has to be collected from home, have another person with you and bring it to the entrance if you can.</li>
        </ul>
      </Section>
      <Section title="When you meet">
        <ul>
          <li>Check their item first, properly and without hurrying. A genuine person won&apos;t mind.</li>
          <li>For a phone, dial *#06# and check the IMEI on <a href="https://sancharsaathi.gov.in" rel="noopener">Sanchar Saathi</a>, the government site that shows whether a handset was reported lost or stolen.</li>
          <li>Erase and sign out of your own devices before you leave home, not on the pavement.</li>
          <li>If it isn&apos;t what was described, say no and go. You can cancel on Zwyp and your item goes back up.</li>
          <li>Confirm the swap only when you&apos;re holding the item and happy with it.</li>
        </ul>
      </Section>
      <Section title="Scams to know about">
        <ul>
          <li><strong>&quot;Pay a small deposit to hold it.&quot;</strong> Swaps and give-aways need no payment. Refuse and report it.</li>
          <li><strong>&quot;Scan this QR code to receive money.&quot;</strong> Scanning a code and typing your UPI PIN sends money. It never brings any in.</li>
          <li><strong>&quot;I&apos;ll courier mine once yours arrives.&quot;</strong> Swap face to face, both items at the same time.</li>
          <li><strong>A switched item.</strong> Check the actual thing you&apos;re taking home, not the one you saw five minutes ago.</li>
        </ul>
      </Section>
      <Section title="If something goes wrong">
        <p>
          Report the listing or the member on Zwyp so our team can look at it and stop it happening to someone else. If
          you&apos;ve lost money to online fraud, call the national cyber crime helpline on 1930 or report it at{" "}
          <a href="https://cybercrime.gov.in" rel="noopener">cybercrime.gov.in</a> as soon as you can. In an emergency, call 112.
        </p>
        <p>
          Trading something valuable? Our notes on <Link href="/swap/phones">phones</Link>,{" "}
          <Link href="/swap/cameras">cameras</Link> and <Link href="/swap/electronics">electronics</Link> list what to test.
        </p>
      </Section>
    </GuidePage>
  );
}
