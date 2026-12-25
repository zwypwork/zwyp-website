import { clsx } from "clsx";
import { ARROW_BOTTOM, ARROW_TOP } from "./logo-mark";

type SwapLoaderProps = {
  className?: string;
  /** Read by screen readers while the loader is visible. */
  label?: string;
};

/**
 * Loading indicator built from the logo arrows, which slide out and trade
 * places. Inherits `currentColor`, so it works on any surface.
 */
export function SwapLoader({ className, label = "Loading" }: SwapLoaderProps) {
  return (
    <span role="status" className={clsx("inline-flex", className)}>
      <svg viewBox="0 0 100 100" className="size-full overflow-visible" aria-hidden>
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={ARROW_TOP} className="swap-loader__top" />
          <path d={ARROW_BOTTOM} className="swap-loader__bottom" />
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Two plates that keep trading places: the button, waiting. */
export function PlateLoader({ label }: { label: string }) {
  return (
    <span role="status" className="plates">
      <span className="plates-a">
        <svg viewBox="0 0 100 100" aria-hidden fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
          <path d={ARROW_TOP} />
          <path d={ARROW_BOTTOM} />
        </svg>
      </span>
      <span className="plates-b" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Full-screen loader shown while the session is resolving. */
export function ScreenLoader({ label = "Loading Zwyp" }: { label?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center">
      <PlateLoader label={label} />
    </div>
  );
}
