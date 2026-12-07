"use client";

import { useEffect, useRef } from "react";

/**
 * Marks a container so its children rise in, one after another, the first
 * time it scrolls into view. Give each child `style={{ "--i": index }}` for
 * the stagger. Content already on screen at load reveals at once.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      element.dataset.reveal = "in";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.reveal = "in";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Style for the nth child of a revealed group. */
export const revealIndex = (index: number) => ({ "--i": index }) as React.CSSProperties;
