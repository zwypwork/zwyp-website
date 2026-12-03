"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { SelectableTag } from "@/components/ui/swap-tag";
import { CATEGORIES } from "@/lib/data/categories";
import type { UserWants } from "@/types/user";

export const MAX_KEYWORDS = 15;
const MAX_KEYWORD_LENGTH = 40;

type WantsPickerProps = {
  value: UserWants;
  onChange: (wants: UserWants) => void;
};

/** Picks wanted categories and specific items. */
export function WantsPicker({ value, onChange }: WantsPickerProps) {
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);

  function toggleCategory(id: string) {
    const categoryIds = value.categoryIds.includes(id)
      ? value.categoryIds.filter((item) => item !== id)
      : [...value.categoryIds, id];
    onChange({ ...value, categoryIds });
  }

  function addKeyword() {
    const keyword = draft.trim().replace(/\s+/g, " ").toLowerCase();
    if (!keyword) return;
    if (keyword.length > MAX_KEYWORD_LENGTH) {
      setHint(`Keep each item under ${MAX_KEYWORD_LENGTH} characters.`);
      return;
    }
    if (value.keywords.includes(keyword)) {
      setHint(`“${keyword}” is already on your list.`);
      return;
    }
    if (value.keywords.length >= MAX_KEYWORDS) {
      setHint(`You can add up to ${MAX_KEYWORDS} items. Remove one to add another.`);
      return;
    }
    setHint(null);
    setDraft("");
    onChange({ ...value, keywords: [...value.keywords, keyword] });
  }

  function removeKeyword(keyword: string) {
    onChange({ ...value, keywords: value.keywords.filter((item) => item !== keyword) });
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-[15px] font-semibold text-ink">What kinds of things are you after?</legend>
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((category) => (
            <SelectableTag
              key={category.id}
              label={category.label}
              selected={value.categoryIds.includes(category.id)}
              onToggle={() => toggleCategory(category.id)}
            />
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3">
        <label htmlFor="want-keyword" className="text-[15px] font-semibold text-ink">
          Anything specific?
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            addKeyword();
          }}
          className="flex gap-2"
        >
          <input
            id="want-keyword"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Road bike, PS5, sewing machine…"
            enterKeyHint="done"
            className="h-12 min-w-0 flex-1 rounded-(--radius-field) bg-white px-4 text-[15px] ring-1 ring-line outline-none ring-inset placeholder:text-muted/70 focus:ring-2 focus:ring-spark"
          />
          <button
            type="submit"
            aria-label="Add item"
            className="grid size-12 shrink-0 place-items-center rounded-(--radius-field) bg-mist text-violet transition-colors hover:bg-lilac/60"
          >
            <Icon name="plus" />
          </button>
        </form>
        {hint && (
          <p role="status" className="text-[13px] text-muted">
            {hint}
          </p>
        )}
        <ul className="flex flex-wrap gap-2.5" aria-label="Items you want">
          <AnimatePresence initial={false}>
            {value.keywords.map((keyword) => (
              <motion.li
                key={keyword}
                layout
                initial={{ opacity: 0, scale: 0.8, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
              >
                <SelectableTag label={keyword} selected removable onToggle={() => removeKeyword(keyword)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

export function hasWants(wants: UserWants) {
  return wants.categoryIds.length > 0 || wants.keywords.length > 0;
}
