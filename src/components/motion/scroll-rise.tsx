"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * A section that builds in as it scrolls up into view: it rises, grows to
 * full size and comes into focus, tied to the scroll position so it never
 * plays ahead of the reader.
 */
export function ScrollRise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 55%"] });
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [90, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [0.93, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [0.25, 1]);

  return (
    <motion.div ref={ref} style={{ y, scale, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

/** The hero eases back and fades a little as you scroll past it. */
export function ScrollRecede({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 140]);
  const scale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], reduceMotion ? [1, 1] : [1, 0.15]);

  return (
    <motion.div ref={ref} style={{ y, scale, opacity }} className={className}>
      {children}
    </motion.div>
  );
}
