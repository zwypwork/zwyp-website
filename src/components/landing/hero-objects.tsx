"use client";

import { clsx } from "clsx";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect } from "react";
import { Glyph, type GlyphName } from "./object-glyphs";

type Token = {
  glyph: GlyphName;
  /** Position as a share of the hero box. */
  left: string;
  top: string;
  /** 1 = nearest (largest, moves most), 3 = farthest. */
  depth: 1 | 2 | 3;
  rotate: number;
  hideOnPhone?: boolean;
};

const TOKENS: Token[] = [
  { glyph: "guitar", left: "2%", top: "8%", depth: 2, rotate: -14, hideOnPhone: true },
  { glyph: "camera", left: "44%", top: "-2%", depth: 3, rotate: 10 },
  { glyph: "headphones", left: "90%", top: "4%", depth: 1, rotate: 12 },
  { glyph: "bike", left: "-1%", top: "74%", depth: 1, rotate: 8, hideOnPhone: true },
  { glyph: "gamepad", left: "38%", top: "88%", depth: 3, rotate: -10, hideOnPhone: true },
  { glyph: "watch", left: "94%", top: "62%", depth: 2, rotate: -8 },
  { glyph: "lamp", left: "52%", top: "46%", depth: 3, rotate: 6, hideOnPhone: true },
  { glyph: "gift", left: "80%", top: "92%", depth: 3, rotate: 14, hideOnPhone: true },
];

const SIZE = { 1: "size-20 sm:size-24", 2: "size-16 sm:size-20", 3: "size-12 sm:size-14" } as const;
const PULL = { 1: 38, 2: 22, 3: 10 } as const;
const LIFT = { 1: -0.35, 2: -0.22, 3: -0.1 } as const;

/**
 * Tiles of everyday things floating around the hero at three depths. They
 * lean away from the pointer and drift upward at different speeds as the
 * page scrolls, which gives the hero real depth without any 3D library.
 */
export function HeroObjects() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const smoothY = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const { scrollY } = useScroll();

  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion, pointerX, pointerY]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 max-sm:hidden">
      {TOKENS.map((token, index) => (
        <FloatingToken
          key={token.glyph}
          token={token}
          index={index}
          x={smoothX}
          y={smoothY}
          scrollY={scrollY}
          still={Boolean(reduceMotion)}
        />
      ))}
    </div>
  );
}

function FloatingToken({
  token,
  index,
  x,
  y,
  scrollY,
  still,
}: {
  token: Token;
  index: number;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scrollY: MotionValue<number>;
  still: boolean;
}) {
  const pull = PULL[token.depth];
  const offsetX = useTransform(x, (value) => (still ? 0 : -value * pull));
  const pointerOffsetY = useTransform(y, (value) => (still ? 0 : -value * pull));
  const scrollOffsetY = useTransform(scrollY, (value) => (still ? 0 : value * LIFT[token.depth]));
  const offsetY = useTransform(() => pointerOffsetY.get() + scrollOffsetY.get());
  const spin = useTransform(scrollY, (value) => token.rotate + (still ? 0 : value * 0.02 * (index % 2 ? 1 : -1)));
  const tiltX = useTransform(y, (value) => (still ? 0 : value * 24));
  const tiltY = useTransform(x, (value) => (still ? 0 : -value * 24));

  return (
    <motion.div
      className={clsx("absolute", token.hideOnPhone && "max-sm:hidden")}
      style={{ left: token.left, top: token.top, x: offsetX, y: offsetY, rotate: spin }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.25 + index * 0.07, type: "spring", stiffness: 140, damping: 16 }}
    >
      <div className="animate-bob" style={{ animationDelay: `${index * -0.9}s`, animationDuration: `${5 + token.depth}s` }}>
        <motion.div
          style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 600 }}
          className={clsx(
            "grid place-items-center rounded-[28%] ring-1",
            SIZE[token.depth],
            token.depth === 1 && "bg-white text-violet shadow-lift ring-white",
            token.depth === 2 && "bg-white/80 text-spark shadow-press ring-white/80 backdrop-blur-sm",
            token.depth === 3 && "bg-mist/70 text-lilac ring-lilac/40 blur-[1px]",
          )}
        >
          <Glyph name={token.glyph} className="size-1/2" strokeWidth={token.depth === 1 ? 1.5 : 1.7} />
        </motion.div>
      </div>
    </motion.div>
  );
}
