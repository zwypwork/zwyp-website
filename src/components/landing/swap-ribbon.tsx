import { Icon } from "@/components/icons/icon";

const PAIRS = [
  ["Guitar", "Cycle"],
  ["Film camera", "Record player"],
  ["Headphones", "Typewriter"],
  ["Board games", "Novels"],
  ["Armchair", "Desk lamp"],
  ["Running shoes", "Backpack"],
  ["Monstera", "Cookbooks"],
  ["Game controller", "Smart watch"],
] as const;

/**
 * A quiet strip of swaps people make, gliding slowly sideways on its own.
 * It runs as a CSS transform animation (no scroll tracking), pauses under
 * the pointer and stays still when reduced motion is on.
 */
export function SwapRibbon() {
  return (
    <section aria-label="Swaps people make" className="py-10 sm:py-14">
      <div className="ribbon-mask overflow-hidden">
        <ul className="ribbon-track flex w-max items-center py-3">
          {[...PAIRS, ...PAIRS].map(([a, b], index) => (
            <li
              key={index}
              aria-hidden={index >= PAIRS.length || undefined}
              className="mr-3 flex shrink-0 items-center gap-3 rounded-full sm:mr-4 bg-white/90 py-2.5 pr-5 pl-5 shadow-card ring-1 ring-line/70 sm:py-3 sm:pr-6 sm:pl-6"
            >
              <span className="font-display text-lg whitespace-nowrap text-ink-violet sm:text-xl">{a}</span>
              <span className="grid size-8 place-items-center rounded-full bg-mist text-violet">
                <Icon name="swap" className="size-4" strokeWidth={2.2} />
              </span>
              <span className="font-display text-lg whitespace-nowrap text-ink-violet sm:text-xl">{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
