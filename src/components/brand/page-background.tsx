import { clsx } from "clsx";
import { Glyph, type GlyphName } from "@/components/landing/object-glyphs";
import { ARROW_BOTTOM, ARROW_TOP } from "./logo-mark";

type Scatter = { glyph: GlyphName; left: string; top: string; size: number; rotate: number; phone?: boolean };

/** A few large things, spread wide so the page never feels busy. */
const SCATTER: Scatter[] = [
  { glyph: "guitar", left: "4%", top: "14%", size: 92, rotate: -16, phone: true },
  { glyph: "camera", left: "86%", top: "10%", size: 78, rotate: 12 },
  { glyph: "bike", left: "72%", top: "48%", size: 120, rotate: -6 },
  { glyph: "headphones", left: "10%", top: "62%", size: 84, rotate: 10, phone: true },
  { glyph: "watch", left: "44%", top: "84%", size: 64, rotate: -12 },
  { glyph: "lamp", left: "92%", top: "78%", size: 70, rotate: 8, phone: true },
  { glyph: "book", left: "32%", top: "30%", size: 58, rotate: 14 },
];

/**
 * The page background: a fine dot grid like a perforated swap tag, a handful
 * of large outline objects, and the two logo arrows drawn huge and faint
 * across the page. It never moves with JavaScript. The colour shift as you
 * scroll is a CSS scroll-linked fade between solid layers, which the browser
 * runs off the main thread, so scrolling stays smooth.
 */
export function PageBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-paper">
      <div className="wash wash-blush" />
      <div className="wash wash-cool" />
      <div className="wash wash-deep" />
      <div className="bg-dots absolute inset-0" />

      <svg
        viewBox="0 0 100 100"
        className="absolute -top-[18vmax] -left-[22vmax] size-[70vmax] -rotate-12 text-violet/[0.05]"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ARROW_TOP} />
      </svg>
      <svg
        viewBox="0 0 100 100"
        className="absolute -right-[24vmax] -bottom-[22vmax] size-[72vmax] rotate-6 text-spark/[0.05]"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ARROW_BOTTOM} />
      </svg>

      {SCATTER.map((item) => (
        <span
          key={item.glyph}
          className={clsx("absolute text-violet/[0.11]", !item.phone && "max-sm:hidden")}
          style={{ left: item.left, top: item.top, width: item.size, height: item.size, transform: `rotate(${item.rotate}deg)` }}
        >
          <Glyph name={item.glyph} strokeWidth={1.1} className="block size-full" />
        </span>
      ))}
    </div>
  );
}
