import { clsx } from "clsx";

/** Arrow paths of the Zwyp mark, drawn on a 100×100 grid. Shared with the loader. */
export const ARROW_TOP = "M19 33.5H81.5M61 18L81.5 33.5L61 49";
export const ARROW_BOTTOM = "M81.5 66.5H19M39 51L19 66.5L39 82";

type LogoMarkProps = {
  className?: string;
  /** Accessible name; omit when the mark sits next to visible brand text. */
  title?: string;
};

/** The Zwyp app icon: two swap arrows on a violet tile. */
export function LogoMark({ className, title }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={clsx("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="100" height="100" rx="22" fill="var(--color-violet)" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={ARROW_TOP} />
        <path d={ARROW_BOTTOM} />
      </g>
    </svg>
  );
}
