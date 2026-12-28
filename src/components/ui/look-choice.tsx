"use client";

import { useSyncExternalStore } from "react";
import { Segmented } from "@/components/market/segmented";
import { chooseLook, LOOKS, onLookChange, readLook } from "@/lib/look";

/** Light, dark, or the same as the device. Kept in this browser only. */
export function LookChoice({ className }: { className?: string }) {
  const look = useSyncExternalStore(onLookChange, readLook, () => "system" as const);
  return <Segmented label="Theme" options={LOOKS} value={look} onChange={chooseLook} className={className} />;
}
