import Link from "next/link";
import { GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.hinglish;
export const metadata = pageMeta({ ...guide, article: guide });

export default function HinglishGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Purana saman exchange karne ke liye uski saaf photo lekar Zwyp par list karein, likhein ki badle mein kya chahiye, aur jo
          offer pasand aaye use chun lein. Phir public jagah par milkar saman badal lein. Isme paise nahi lagte.
        </p>
      }
    >
      <Section title="Saman badalne wala app kaun sa hai?">
        <p>
          Zwyp ek free barter app hai jo poore India mein chalta hai. Yahan log saman bechte nahi, balki ek cheez ke badle
          doosri cheez lete hain, ya use free mein de dete hain. Download karne ki zaroorat nahi: phone ke browser mein{" "}
          <Link href="/">zwyp.in</Link> kholein.
        </p>
      </Section>
      <Section title="Old saman exchange kaise kare: 5 steps">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li><strong>Photo lein.</strong> Din ki roshni mein, aur koi kharabi ho to woh bhi dikhayein.</li>
          <li><strong>List karein.</strong> Naam, condition aur apna area likhein. Ghar ka pura address na dein.</li>
          <li><strong>Batayein kya chahiye.</strong> Jaise &quot;table lamp&quot; ya &quot;koi bhi novel&quot;. Pata na ho to khali chhod dein.</li>
          <li><strong>Offer chunein.</strong> Jise aap chunenge, usi ke saath chat khulegi.</li>
          <li><strong>Milkar badlein.</strong> Pehle unka saman check karein, phir apna dein, aur Zwyp par confirm karein.</li>
        </ol>
      </Section>
      <Section title="Purani kitab exchange kaise kare?">
        <p>
          Kitab ka edition, saal aur class ya semester zaroor likhein. JEE, NEET ya engineering ki kitabein poore set mein
          jaldi exchange hoti hain. Badle mein agle semester ki kitabein maang sakte hain. Photocopy wali kitabein Zwyp par
          allowed nahi hain. Aur jaankari English mein: <Link href="/swap/textbooks">textbooks</Link> aur{" "}
          <Link href="/swap/books">novels</Link>.
        </p>
      </Section>
      <Section title="Kya kya exchange kar sakte hain?">
        <ul>
          <li><Link href="/swap/clothes">Kapde aur joote</Link></li>
          <li><Link href="/swap/phones">Purana phone</Link> aur <Link href="/swap/electronics">headphones, speaker, keyboard</Link></li>
          <li><Link href="/swap/furniture">Furniture aur kitchen ka saman</Link></li>
          <li><Link href="/swap/cycles">Cycle</Link>, <Link href="/swap/musical-instruments">guitar</Link> aur <Link href="/swap/sports-and-fitness">gym ka saman</Link></li>
          <li><Link href="/swap/toys">Bachchon ke khilone</Link></li>
        </ul>
        <p>Dawaiyan, sharab, tambaku, hathiyar, janwar aur nakli saman allowed nahi hain.</p>
      </Section>
      <Section title="Kya yeh safe hai?">
        <ul>
          <li>Din mein, bheed wali public jagah par milein, jaise cafe ya metro station.</li>
          <li>Kisi ko paise, deposit ya OTP na dein. Swap mein inki zaroorat nahi hoti.</li>
          <li>Phone dene se pehle apna account hatakar use reset karein.</li>
          <li>Saman theek na lage to mana kar dein. Aap swap cancel kar sakte hain.</li>
        </ul>
      </Section>
      <Section title="Agar koi exchange na kare to?">
        <p>
          Do teen chhoti cheezein ek saath list karein, ya &quot;Either&quot; chunein, taki log use free mein bhi maang sakein. Phir
          bhi koi na mile to kisi zarooratmand ko de dein: <Link href="/give-away">free mein dene ka tarika</Link>.
        </p>
      </Section>
    </GuidePage>
  );
}
