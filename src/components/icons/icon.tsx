"use client";

import { clsx } from "clsx";
import { motion, useReducedMotion } from "motion/react";

/**
 * Zwyp's own line icon set, drawn on a 24×24 grid with a 1.8 stroke.
 * Each icon is a list of path strings so it can be drawn stroke by stroke.
 */
const ICONS = {
  mail: [
    "M4.5 6h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z",
    "M4 7.5l8 5.5 8-5.5",
  ],
  lock: [
    "M7 10.5h10a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 17 20H7a1.5 1.5 0 0 1-1.5-1.5V12A1.5 1.5 0 0 1 7 10.5Z",
    "M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5",
  ],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M4.5 20a7.5 7.5 0 0 1 15 0"],
  eye: [
    "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z",
    "M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  ],
  eyeOff: [
    "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z",
    "M4 4l16 16",
  ],
  camera: [
    "M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z",
    "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  ],
  pin: [
    "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z",
    "M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  ],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  plus: ["M12 5v14", "M5 12h14"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z", "M15.5 15.5L20 20"],
  chevronRight: ["M9.5 6l6 6-6 6"],
  chevronLeft: ["M14.5 6l-6 6 6 6"],
  arrowLeft: ["M19 12H5", "M11 6l-6 6 6 6"],
  logout: ["M14 4.5h4.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H14", "M10 8l-4 4 4 4", "M6 12h9.5"],
  pencil: ["M15.5 5.5l3 3L9 18H6v-3l9.5-9.5Z", "M13.5 7.5l3 3"],
  tag: [
    "M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0Z",
    "M8.5 9a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z",
  ],
  alert: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 8v5", "M12 16.5v.01"],
  swap: ["M4 8.5h15", "M15 4.5l4 4-4 4", "M20 15.5H5", "M9 11.5l-4 4 4 4"],
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  className?: string;
  /** Draw the strokes in when the icon mounts. */
  draw?: boolean;
  /** Delay before drawing starts, in seconds. */
  delay?: number;
  strokeWidth?: number;
};

export function Icon({ name, className, draw = false, delay = 0, strokeWidth = 1.8 }: IconProps) {
  const reduceMotion = useReducedMotion();
  const animate = draw && !reduceMotion;

  return (
    <svg
      viewBox="0 0 24 24"
      className={clsx("size-5 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name].map((d, index) =>
        animate ? (
          <motion.path
            key={d}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.5, delay: delay + index * 0.12, ease: [0.65, 0, 0.35, 1] },
              opacity: { duration: 0.1, delay: delay + index * 0.12 },
            }}
          />
        ) : (
          <path key={d} d={d} />
        ),
      )}
    </svg>
  );
}
