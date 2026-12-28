"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";
import { sizedPhoto } from "@/lib/media/photos";
import type { Listing } from "@/types/market";
import { Glyph, type GlyphName } from "./object-glyphs";

const TONE = { swap: "var(--color-spark)", give: "#17865f", either: "var(--color-marigold)" } as const;
const FILL: GlyphName[] = ["guitar", "camera", "bike", "headphones", "lamp", "book", "gamepad", "watch", "backpack"];
const COUNT = 9;

/**
 * What's on the market right now, going round like a rack of tags. Drag to
 * spin it. Decoration only: the same items are listed properly further down.
 */
export function ItemRing({ items }: { items: Listing[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const hold = useRef<{ x: number; from: number } | null>(null);
  const spin = useRef(0);
  const photos = items.filter((item) => item.photos[0]).slice(0, COUNT);
  const cards = Array.from({ length: COUNT }, (_, index) => photos[index] ?? null);

  const down = (event: PointerEvent) => {
    hold.current = { x: event.clientX, from: spin.current };
    if (stage.current) stage.current.dataset.held = "";
  };
  const move = (event: PointerEvent) => {
    if (!hold.current || !stage.current) return;
    spin.current = hold.current.from + (event.clientX - hold.current.x) * 0.35;
    stage.current.style.setProperty("--spin", `${spin.current}deg`);
  };
  const up = () => {
    hold.current = null;
    delete stage.current?.dataset.held;
  };

  return (
    <div
      ref={stage}
      aria-hidden
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      className="ring-stage grid select-none place-items-center [--r:172px] [--w:118px] sm:[--r:228px] sm:[--w:150px] lg:[--r:264px] lg:[--w:172px]"
    >
      <div className="ring-tip">
        <div className="ring-hand">
          <div className="ring-spin">
            {cards.map((item, index) => (
              <div key={index} className="ring-plate" style={{ "--a": `${(360 / COUNT) * index}deg`, "--tone": TONE[item?.type ?? (index % 3 === 0 ? "either" : "swap")] } as CSSProperties}>
                {item ? (
                  // eslint-disable-next-line @next/next/no-img-element -- sized by the photo CDN
                  <img src={sizedPhoto(item.photos[0], 300, 384)} alt="" draggable={false} decoding="async" className="size-full rounded-b-[12px] border-[5px] border-white bg-white object-cover" />
                ) : (
                  <span className="grid size-full place-items-center rounded-b-[12px] border-[5px] border-white bg-haze text-violet">
                    <Glyph name={FILL[index]} strokeWidth={1.3} className="size-1/2" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
