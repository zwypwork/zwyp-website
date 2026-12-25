import { clsx } from "clsx";
import type { CSSProperties } from "react";
import { ARROW_BOTTOM, ARROW_TOP } from "./logo-mark";

/*
 * Solid things built from plain CSS boxes, so they weigh nothing and stay
 * sharp. Put them inside something with the class "wakes" and they react when
 * it is hovered. They are decoration: the text beside them says it all.
 */

const EDGE = 9;

/** A Zwyp coin with a real edge. `size` is its width in pixels. */
export function Coin({ size = 132, className }: { size?: number; className?: string }) {
  const step = Math.max(1, size / 100);
  return (
    <span aria-hidden className={clsx("obj", className)}>
      <span className="coin" style={{ "--d": `${size}px` } as CSSProperties}>
        {Array.from({ length: EDGE }, (_, index) => (
          <i key={index} style={{ "--z": `${(index - (EDGE - 1) / 2) * step}px` } as CSSProperties}>
            {(index === 0 || index === EDGE - 1) && <Zed />}
          </i>
        ))}
      </span>
    </span>
  );
}

function Zed() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 5h14L5 19h14" />
    </svg>
  );
}

function Arrows({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
      <path d={ARROW_TOP} />
      <path d={ARROW_BOTTOM} />
    </svg>
  );
}

/** An open parcel with something coming out of it. */
export function Parcel({ size = 118, className }: { size?: number; className?: string }) {
  return (
    <span aria-hidden className={clsx("obj", className)}>
      <span className="cube" style={{ "--c": `${size}px` } as CSSProperties}>
        <i className="floor" />
        <i className="rear" />
        <i className="left" />
        <i className="rise">
          <svg viewBox="0 0 100 100" className="size-[78%]">
            <path d="M16 30h58v38a18 18 0 0 1-18 18H34a18 18 0 0 1-18-18Z" fill="#fff" />
            <path d="M74 40h6a11 11 0 0 1 0 24h-7" fill="none" stroke="#fff" strokeWidth="8" />
            <path d="M16 30h58v14H16Z" fill="var(--color-violet)" />
          </svg>
        </i>
        <i className="right" />
        <i className="front">
          <Arrows className="size-1/2 text-[#7d4f1e]" />
        </i>
        <i className="flap flap-rear" />
        <i className="flap flap-front" />
      </span>
    </span>
  );
}

/** A present whose lid lifts. */
export function Gift({ size = 112, className }: { size?: number; className?: string }) {
  const lip = Math.round(size * 0.05);
  const deep = Math.round(size * 0.26);
  const half = size / 2 + lip;
  return (
    <span aria-hidden className={clsx("obj", className)}>
      <span className="cube" style={{ "--c": `${size}px`, "--side": "#fff", "--lid": "#fff" } as CSSProperties}>
        <i className="floor" />
        <i className="rear ribbon" />
        <i className="left ribbon" />
        <i className="right ribbon" />
        <i className="front ribbon" />
        <span className="lid">
          {[0, 90, 180, 270].map((turn) => (
            <i
              key={turn}
              className="ribbon"
              style={{ left: -lip, right: -lip, top: -lip, height: deep, transform: `rotateY(${turn}deg) translateZ(${half}px)`, filter: turn === 90 ? "brightness(0.86)" : undefined }}
            />
          ))}
          <i className="ribbon" style={{ left: -lip, top: -lip - half, width: half * 2, height: half * 2, transform: "rotateX(90deg)", filter: "brightness(0.97)" }} />
          <svg viewBox="0 0 100 60" className="absolute" style={{ width: size * 0.8, left: size * 0.1, bottom: `calc(100% + ${lip - 2}px)` }}>
            <path d="M50 56C34 60 10 48 12 26 14 8 40 14 50 52 60 14 86 8 88 26 90 48 66 60 50 56Z" fill="var(--color-marigold)" />
            <path d="M50 52C40 34 28 26 24 32s8 20 26 20ZM50 52c10-18 22-26 26-20s-8 20-26 20Z" fill="#d98500" />
            <rect x="42" y="42" width="16" height="16" rx="5" fill="#ffc655" />
          </svg>
        </span>
      </span>
    </span>
  );
}
