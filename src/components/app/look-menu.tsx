"use client";

import { clsx } from "clsx";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { chooseLook, LOOKS, onLookChange, readLook, type Look } from "@/lib/look";

const ICONS: Record<Look, IconName> = { system: "device", light: "sun", dark: "moon" };

/** The theme button in the top bar: a sun or a moon, opening the three choices. */
export function LookMenu() {
  const look = useSyncExternalStore(onLookChange, readLook, () => "system" as const);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const items = () => [...(rootRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]") ?? [])];

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLButtonElement>("[aria-checked=true]")?.focus();
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === "Home" ? 0 : event.key === "End" ? all.length - 1 : at + (event.key === "ArrowDown" ? 1 : -1);
      all[(next + all.length) % all.length]?.focus();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Theme"
        title="Theme"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={clsx("header-icon", open && "bg-mist")}
      >
        {/* The page's own theme picks the icon, so it is right before anything loads. */}
        <Icon name="sun" className="size-6 in-data-[theme=dark]:hidden" />
        <Icon name="moon" className="size-6 not-in-data-[theme=dark]:hidden" />
      </button>
      {open && (
        <div role="menu" aria-label="Theme" onKeyDown={onKey} className="look-menu absolute top-full right-0 z-50 mt-2 w-44 rounded-xl bg-card p-1.5 shadow-lift ring-1 ring-line">
          {LOOKS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={look === id}
              tabIndex={-1}
              onClick={() => {
                chooseLook(id);
                close();
              }}
              className={clsx("flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-ink hover:bg-mist", look === id ? "font-semibold" : "font-medium")}
            >
              <Icon name={ICONS[id]} className="text-muted" />
              <span className="flex-1 text-left">{label}</span>
              {look === id && <Icon name="check" className="size-4 text-link" strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
