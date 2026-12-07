"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/icons/icon";
import { revealIndex, useReveal } from "@/components/motion/use-reveal";
import { SHELF, type ShowcaseItem } from "@/lib/data/showcase";
import { ShowcasePhoto } from "./showcase-photo";

/** Masonry of example items, each with its tag and what its owner wants. */
export function ItemShelf() {
  const ref = useReveal<HTMLUListElement>();
  return (
    <ul ref={ref} data-reveal="" className="columns-2 gap-4 sm:gap-6 lg:columns-4">
      {SHELF.map((item, index) => (
        <ShelfItem key={item.id} item={item} index={index} />
      ))}
    </ul>
  );
}

function ShelfItem({ item, index }: { item: ShowcaseItem; index: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      className="group mb-6 break-inside-avoid sm:mb-8"
      style={revealIndex(index)}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <div className="relative overflow-hidden rounded-[20px] bg-mist" style={{ aspectRatio: item.ratio }}>
        <ShowcasePhoto
          item={item}
          sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 50vw"
          className="transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-105"
        />
      </div>
      <motion.span
        className="swap-tag relative -mt-5 ml-3 !min-h-0 py-1.5 text-[13px] font-semibold whitespace-nowrap sm:text-sm"
        style={{ "--tag-bg": "var(--color-mist)", "--tag-fg": "var(--color-ink-violet)" } as React.CSSProperties}
        variants={
          reduceMotion
            ? undefined
            : { rest: { rotate: 0 }, hover: { rotate: [0, -6, 4, -2, 0], transition: { duration: 0.7 } } }
        }
      >
        {item.name}
      </motion.span>
      <p className="mt-2.5 px-1 text-sm text-ink">
        Wants {item.wants}
      </p>
      <p className="mt-0.5 flex items-center gap-1 px-1 text-[13px] text-muted">
        <Icon name="pin" className="size-3.5 shrink-0 text-violet" />
        {item.area}
      </p>
    </motion.li>
  );
}
