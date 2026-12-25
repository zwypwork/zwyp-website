"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/icons/icon";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/** Modal built on the native <dialog>, which handles focus and Escape. */
export function Dialog({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={title}
      className="sheet bg-paper p-0 text-ink backdrop:bg-ink-violet/60 sm:m-auto sm:w-[min(100%-2rem,32rem)] sm:rounded-(--radius-panel)"
    >
      <div className="flex max-h-[85dvh] flex-col gap-5 overflow-y-auto p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-mist hover:text-violet"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
