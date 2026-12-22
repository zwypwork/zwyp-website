"use client";

import { clsx } from "clsx";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { revealIndex, useReveal } from "@/components/motion/use-reveal";

const STEPS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "tag",
    title: "Put up what you have",
    body: "Add a photo, then choose to swap it, give it away, or stay open to either.",
  },
  {
    icon: "swap",
    title: "Pick who gets it",
    body: "People nearby tell you why it should go to them, and may offer something in return. You choose one.",
  },
  {
    icon: "handshake",
    title: "Meet and hand over",
    body: "Agree the details in chat, meet somewhere public, and both confirm. Then rate each other.",
  },
];

/**
 * The three steps of a swap, joined by a dashed route that draws itself as
 * the section scrolls past, from listing to handshake.
 */
export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useReveal<HTMLOListElement>();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 75%", "end 60%"] });
  const eased = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const progress = useTransform(eased, (value) => (reduceMotion ? 1 : value));

  return (
    <section ref={sectionRef} aria-labelledby="how-heading" className="shell py-10 lg:py-14">
      <div className="max-w-2xl">
        <h2 id="how-heading" className="font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-[1.05] text-ink-violet">
          How a swap works
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          You talk to the person directly, meet somewhere public, and trade.
        </p>
      </div>

      <div className="relative mt-8">
        <svg
          aria-hidden
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute top-8 left-0 hidden h-28 w-full md:block"
        >
          <motion.path
            d="M80 60 C 300 -20, 420 140, 600 60 S 900 -20, 1120 60"
            fill="none"
            stroke="var(--color-spark)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 12"
            style={{ pathLength: progress }}
          />
        </svg>
        <ol ref={listRef} data-reveal="" className="relative grid gap-5 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              style={revealIndex(index * 2)}
              className={clsx(
                "surface relative flex flex-col rounded-[18px] p-6 ring-1 ring-white sm:p-8",
                index === 1 && "md:translate-y-10",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={clsx(
                    "grid size-14 place-items-center rounded-[12px] shadow-press",
                    index === 1 ? "bg-marigold text-ink-violet" : "bg-violet text-white",
                  )}
                >
                  <Icon name={step.icon} className="size-7" />
                </span>
                <span className="font-display text-5xl text-mist" aria-hidden>
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
