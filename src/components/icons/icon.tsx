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
  chevronDown: ["M6 9.5l6 6 6-6"],
  arrowDown: ["M12 5v14", "M6 13l6 6 6-6"],
  arrowRight: ["M5 12h14", "M13 6l6 6-6 6"],
  sliders: ["M4 7h9", "M17 7h3", "M15 5v4", "M4 17h3", "M11 17h9", "M9 15v4"],
  sparkle: ["M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5Z", "M18.5 15.5c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5Z"],
  arrowLeft: ["M19 12H5", "M11 6l-6 6 6 6"],
  logout: ["M14 4.5h4.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H14", "M10 8l-4 4 4 4", "M6 12h9.5"],
  pencil: ["M15.5 5.5l3 3L9 18H6v-3l9.5-9.5Z", "M13.5 7.5l3 3"],
  tag: [
    "M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0Z",
    "M8.5 9a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1Z",
  ],
  alert: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 8v5", "M12 16.5v.01"],
  swap: ["M4 8.5h15", "M15 4.5l4 4-4 4", "M20 15.5H5", "M9 11.5l-4 4 4 4"],
  turn: ["M4.5 11a7.5 7.5 0 0 1 13-4.5L20 9", "M20 4.5V9h-4.5", "M19.5 13a7.5 7.5 0 0 1-13 4.5L4 15", "M4 19.5V15h4.5"],
  home: ["M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1Z"],
  bell: [
    "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15Z",
    "M10 20.5a2 2 0 0 0 4 0",
  ],
  chat: ["M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z"],
  star: ["M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8Z"],
  flag: ["M5.5 21V4.5", "M5.5 5h11l-2 4 2 4h-11"],
  ban: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M5.6 5.6l12.8 12.8"],
  trash: ["M4.5 7h15", "M9.5 7V4.5h5V7", "M6.5 7l1 13h9l1-13", "M10 11v5.5", "M14 11v5.5"],
  pause: ["M9 5.5v13", "M15 5.5v13"],
  play: ["M7.5 5.2v13.6a.6.6 0 0 0 .9.5l10.5-6.8a.6.6 0 0 0 0-1L8.4 4.7a.6.6 0 0 0-.9.5Z"],
  image: [
    "M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5Z",
    "M3.5 16l5-5 4.5 4.5 2.5-2.5 5 5",
    "M15.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  ],
  send: ["M4.5 12 20 4.5l-4 15.5-4.5-6Z", "M11.5 14 20 4.5"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M12 7.5V12l3 2"],
  rupee: ["M7 4.5h10", "M7 9h10", "M9.5 4.5a4.5 4.5 0 0 1 0 9H7l7.5 6.5"],
  gift: ["M4.5 9h15v3.5h-15Z", "M5.5 12.5v7h13v-7", "M12 9v10.5", "M12 9c-1-2.5-3.5-4.5-4.5-3S9.5 9 12 9Zm0 0c1-2.5 3.5-4.5 4.5-3S14.5 9 12 9Z"],
  handshake: [
    "M3 11.5l4-4 4.5 1.5L15 7.5l6 4",
    "M7 7.5l-4 4 6.5 6.5a1.5 1.5 0 0 0 2.1 0l.4-.4",
    "M21 11.5l-6.5 6.5a1.5 1.5 0 0 1-2.1 0L9 14.5",
    "M11.5 9 9 11.5a1.4 1.4 0 0 0 2 2l2.5-2",
  ],
  grid: ["M4.5 4.5h6v6h-6Z", "M13.5 4.5h6v6h-6Z", "M4.5 13.5h6v6h-6Z", "M13.5 13.5h6v6h-6Z"],
  bag: ["M5.5 8.5h13l1 11.5h-15Z", "M9 11V7a3 3 0 0 1 6 0v4"],
  coin: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z", "M9 8.5h6l-6 7h6"],
  people: ["M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z", "M2.5 19.5a6.5 6.5 0 0 1 13 0", "M15.5 4.8a3.5 3.5 0 0 1 0 6.4", "M18 14a6.5 6.5 0 0 1 3.5 5.5"],
  bookmark: ["M7 4.5h10a.8.8 0 0 1 .8.8v14.2L12 15.5l-5.8 4V5.3a.8.8 0 0 1 .8-.8Z"],
  heart: ["M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"],
  trend: ["M4 16.5l5.5-5.5 3.5 3.5 7-7", "M15 7.5h5v5"],
  chart: ["M4.5 20h15", "M7 16.5v-5", "M12 16.5v-10", "M17 16.5v-7"],
  box: ["M12 3.5l8 4v9l-8 4-8-4v-9Z", "M4 7.5l8 4 8-4", "M12 11.5v9"],
  truck: ["M3 6.5h11v10H3Z", "M14 10h4l3 3v3.5h-7Z", "M7.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z", "M17.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z"],
  sun: ["M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M12 2.8v2.4", "M12 18.8v2.4", "M2.8 12h2.4", "M18.8 12h2.4", "M5.5 5.5l1.7 1.7", "M16.8 16.8l1.7 1.7", "M5.5 18.5l1.7-1.7", "M16.8 7.2l1.7-1.7"],
  moon: ["M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z"],
  device: ["M4.5 5h15a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z", "M9 20h6", "M12 16.5V20"],
  more: ["M6 12h.01", "M12 12h.01", "M18 12h.01"],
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
  /** Fill the main shape softly, for the page you are on. */
  filled?: boolean;
};

export function Icon({ name, className, draw = false, delay = 0, strokeWidth = 1.9, filled = false }: IconProps) {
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
          <path key={d} d={d} fill={filled && index === 0 ? "currentColor" : undefined} fillOpacity={filled && index === 0 ? 0.28 : undefined} />
        ),
      )}
    </svg>
  );
}
