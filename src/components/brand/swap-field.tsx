"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

const TILE = 600;
const LENS = 440;

type SwapFieldProps = {
  /** "calm" for working screens, "bold" for the home page hero. */
  tone?: "calm" | "bold";
};

/**
 * The page background: a field of everyday things up for swapping, drawn from
 * the brand pattern. It drifts slowly as you scroll, and on a desktop a soft
 * lens follows the pointer and lights up the objects underneath it, as if
 * you were rummaging through the pile. Everything moves by transform only, so
 * it never repaints the page.
 */
const WASH = {
  bold: ["#f5f2ff", "#fbf0fb", "#f0f2ff", "#ece6ff"],
  calm: ["#f5f2ff", "#f8f1fd", "#f2f1ff", "#f1edff"],
} as const;

export function SwapField({ tone = "calm" }: SwapFieldProps) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const stops = [0, 0.35, 0.7, 1];
  const wash = useTransform(scrollYProgress, stops, reduceMotion ? [WASH[tone][0], WASH[tone][0], WASH[tone][0], WASH[tone][0]] : [...WASH[tone]]);
  // The pattern is strongest at the top and quietens as content takes over.
  const patternOpacity = useTransform(scrollYProgress, [0, 0.4, 1], tone === "bold" ? [0.7, 0.45, 0.35] : [0.5, 0.4, 0.35]);
  const baseRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const base = baseRef.current;
    const lens = lensRef.current;
    const inner = lensInnerRef.current;
    if (!base || !lens || !inner) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.3 };
    const current = { ...target };
    let shift = 0;
    let frame = 0;
    let visible = false;

    const render = () => {
      frame = 0;
      shift = -((window.scrollY * 0.18) % TILE);
      base.style.transform = `translate3d(0, ${shift}px, 0)`;

      if (finePointer) {
        current.x += (target.x - current.x) * 0.16;
        current.y += (target.y - current.y) * 0.16;
        const x = current.x - LENS / 2;
        const y = current.y - LENS / 2;
        lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        inner.style.transform = `translate3d(${-x}px, ${-y + shift}px, 0)`;
        if (Math.abs(target.x - current.x) > 0.3 || Math.abs(target.y - current.y) > 0.3) schedule();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        visible = true;
        lens.dataset.on = "";
      }
      schedule();
    };
    const onLeave = () => {
      visible = false;
      delete lens.dataset.on;
    };

    window.addEventListener("scroll", schedule, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    render();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base colour that shifts as the page scrolls: lavender, blush, a cool tint, then deeper violet. */}
      <motion.div className="absolute inset-0" style={{ backgroundColor: wash }} />
      {/* Colour: a violet glow at the top and a blush one low on the right. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            tone === "bold"
              ? "radial-gradient(70rem 40rem at 15% -10%, rgb(196 181 253 / 0.55), transparent 60%), radial-gradient(50rem 36rem at 100% 85%, rgb(240 171 252 / 0.35), transparent 60%)"
              : "radial-gradient(60rem 32rem at 10% -15%, rgb(196 181 253 / 0.4), transparent 60%), radial-gradient(44rem 30rem at 100% 100%, rgb(240 171 252 / 0.22), transparent 60%)",
        }}
      />
      <motion.div
        ref={baseRef}
        className="absolute inset-x-0 top-0 will-change-transform"
        style={{
          height: `calc(100% + ${TILE * 2}px)`,
          backgroundImage: "url(/field/field.svg)",
          backgroundSize: `${TILE}px ${TILE}px`,
          opacity: patternOpacity,
        }}
      />
      <div
        ref={lensRef}
        className="absolute top-0 left-0 overflow-hidden rounded-full opacity-0 transition-opacity duration-500 will-change-transform data-on:opacity-100"
        style={{
          width: LENS,
          height: LENS,
          maskImage: "radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.55) 38%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.55) 38%, transparent 70%)",
        }}
      >
        <div
          ref={lensInnerRef}
          className="absolute top-0 left-0 will-change-transform"
          style={{
            width: "100vw",
            height: `calc(100vh + ${TILE * 2}px)`,
            backgroundImage: "url(/field/field-lit.svg)",
            backgroundSize: `${TILE}px ${TILE}px`,
          }}
        />
      </div>
    </div>
  );
}

/** One background for every page; bolder on the public home page. */
export function PageBackground() {
  return (
    <Suspense fallback={<SwapField />}>
      <ToneByPath />
    </Suspense>
  );
}

function ToneByPath() {
  return <SwapField tone={usePathname() === "/" ? "bold" : "calm"} />;
}
