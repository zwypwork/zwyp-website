/**
 * Outline drawings of everyday swappable things, on a 24×24 grid. They match
 * the background pattern in public/field, which is drawn from the same set.
 */
export const GLYPHS = {
  camera: ["M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z", "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  headphones: ["M4.5 15v-3a7.5 7.5 0 0 1 15 0v3", "M4.5 14.5h3v5.5H6a1.5 1.5 0 0 1-1.5-1.5Z", "M19.5 14.5h-3v5.5H18a1.5 1.5 0 0 0 1.5-1.5Z"],
  watch: ["M8.5 6.5 9.5 3h5l1 3.5", "M8.5 17.5l1 3.5h5l1-3.5", "M8 6.5h8A1.5 1.5 0 0 1 17.5 8v8a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 16V8A1.5 1.5 0 0 1 8 6.5Z", "M12 9.5V12l1.8 1.2"],
  bike: ["M6 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z", "M18 18.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z", "M6 15l3.5-6h6L18 15", "M9.5 9l3 6H6", "M14.5 6h2.5l-1.5 3"],
  lamp: ["M8 4h8l2.5 6.5h-13Z", "M12 10.5V19", "M8.5 19.5h7"],
  gift: ["M4.5 9h15v3.5h-15Z", "M5.5 12.5v7h13v-7", "M12 9v10.5", "M12 9c-1-2.5-3.5-4.5-4.5-3S9.5 9 12 9Zm0 0c1-2.5 3.5-4.5 4.5-3S14.5 9 12 9Z"],
  gamepad: ["M7 8h10a4 4 0 0 1 4 4.5l-.5 3a2.5 2.5 0 0 1-4.3 1.2L14.5 15h-5l-1.7 1.7a2.5 2.5 0 0 1-4.3-1.2l-.5-3A4 4 0 0 1 7 8Z", "M7.5 10.5v3", "M6 12h3", "M15.5 11.5h.01", "M17.5 13h.01"],
  book: ["M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z", "M12 6.5v13"],
  sneaker: ["M3 17V10.5l3.5 1 3-3 2.5 3.2c3 .8 6.8 1.3 8.5 3.6V17Z", "M3 17h17.5v1.5H3Z", "M10 12.5l1-1", "M12 13.5l1-1"],
  guitar: ["M13.5 10.5 19 5", "M18 3.5l2.5 2.5", "M10.8 9.2a3 3 0 0 0-4.2.3l-.3.4a2.6 2.6 0 0 1-1.6.8 2.7 2.7 0 0 0-1.5 4.6l3 3a2.7 2.7 0 0 0 4.6-1.5 2.6 2.6 0 0 1 .8-1.6l.4-.3a3 3 0 0 0 .3-4.2Z", "M8.5 14.5h.01"],
  speaker: ["M7 3.5h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z", "M12 17.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "M12 8.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"],
  backpack: ["M7 9a5 5 0 0 1 10 0v10.5a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z", "M10 4.5V4a2 2 0 0 1 4 0v.5", "M9.5 14h5v3h-5Z"],
} as const;

export type GlyphName = keyof typeof GLYPHS;

export function Glyph({ name, className, strokeWidth = 1.6 }: { name: GlyphName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {GLYPHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
