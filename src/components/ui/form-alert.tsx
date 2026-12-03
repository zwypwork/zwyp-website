"use client";

import { AnimatePresence, motion } from "motion/react";
import { Icon } from "@/components/icons/icon";

/** Form-level error message that slides open when present. */
export function FormAlert({ message }: { message?: string | null }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          role="alert"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <p className="flex items-start gap-2 rounded-(--radius-field) bg-danger/8 px-4 py-3 text-sm text-danger">
            <Icon name="alert" className="mt-px size-4.5" />
            {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
