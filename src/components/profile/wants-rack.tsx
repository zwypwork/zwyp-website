"use client";

import { motion, useReducedMotion } from "motion/react";
import { SwapTag } from "@/components/ui/swap-tag";
import { categoryLabel } from "@/lib/data/categories";
import type { UserWants } from "@/types/user";

/** Small, varied tilts so the tags read as hung by hand rather than laid out by a grid. */
const TILTS = [-2.5, 1.5, -1, 2, -1.8, 0.8, 2.4, -0.6];

/** A member's wants, shown as tags hanging from a string. */
export function WantsRack({ wants, label = "What I'm after" }: { wants: UserWants; label?: string }) {
  const reduceMotion = useReducedMotion();
  const tags = [
    ...wants.keywords.map((keyword) => ({ key: `k-${keyword}`, label: keyword, specific: true })),
    ...wants.categoryIds.map((id) => ({ key: `c-${id}`, label: categoryLabel(id), specific: false })),
  ];

  return (
    <div className="relative pt-3">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[2.5px] rounded-full bg-lilac" />
      <ul className="flex flex-wrap gap-x-3 gap-y-4" aria-label={label}>
        {tags.map((tag, index) => (
          <motion.li
            key={tag.key}
            initial={reduceMotion ? false : { rotate: TILTS[index % TILTS.length] * 4, opacity: 0, y: -10 }}
            animate={{ rotate: TILTS[index % TILTS.length], opacity: 1, y: 0 }}
            whileHover={reduceMotion ? undefined : { rotate: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 9, delay: index * 0.04 }}
            className="relative origin-[15px_8px]"
          >
            <span aria-hidden className="absolute -top-3 left-[14px] h-3.5 w-[1.5px] bg-ink-violet" />
            <SwapTag tone={tag.specific ? "marigold" : "violet"}>{tag.label}</SwapTag>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
