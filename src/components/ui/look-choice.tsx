"use client";

import { useSyncExternalStore } from "react";
import { Segmented } from "@/components/market/segmented";
import { chooseLook, onLookChange, readLook, type Look } from "@/lib/look";

const OPTIONS: { id: Look; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

/** Light, dark, or the same as the device. Kept in this browser only. */
export function LookChoice({ className }: { className?: string }) {
  const look = useSyncExternalStore(onLookChange, readLook, () => "system" as const);
  return <Segmented label="Theme" options={OPTIONS} value={look} onChange={chooseLook} className={className} />;
}
