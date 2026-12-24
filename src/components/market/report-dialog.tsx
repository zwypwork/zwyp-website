"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { REPORT_REASONS, submitReport } from "@/lib/firebase/safety";
import { useProfile } from "@/stores/session-store";
import type { ReportReason, ReportTarget } from "@/types/market";
import { Dialog } from "./dialog";

type ReportDialogProps = {
  open: boolean;
  onClose: () => void;
  targetType: ReportTarget;
  targetId: string;
  targetLabel: string;
  /** Pre-selected reason, e.g. "no_show" from a stalled deal. */
  initialReason?: ReportReason;
};

const TITLE: Partial<Record<ReportTarget, string>> = { listing: "Report this listing", product: "Report this product", post: "Report this post", comment: "Report this comment" };

/** Sends a listing, member, shop or post to the admin team for review. */
export function ReportDialog({ open, onClose, targetType, targetId, targetLabel, initialReason }: ReportDialogProps) {
  const profile = useProfile();
  const [reason, setReason] = useState<ReportReason | null>(initialReason ?? null);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    if (!profile || !reason) return;
    setSending(true);
    setError(null);
    try {
      await submitReport(profile.uid, { targetType, targetId, targetLabel, reason, details });
      setSent(true);
    } catch (cause) {
      console.error("Report failed", cause);
      setError("The report wasn't sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  function close() {
    onClose();
    setTimeout(() => {
      setSent(false);
      setDetails("");
      setReason(initialReason ?? null);
    }, 200);
  }

  return (
    <Dialog open={open} onClose={close} title={TITLE[targetType] ?? `Report ${targetLabel}`}>
      {sent ? (
        <div className="flex flex-col gap-5">
          <p className="text-[15px] leading-relaxed text-ink/85">
            Thanks. The Zwyp team will review it and remove anything that breaks the rules.
          </p>
          <Button onClick={close}>Done</Button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-ink">What&apos;s wrong?</legend>
            {REPORT_REASONS.map((item) => (
              <label
                key={item.id}
                className={clsx(
                  "flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-[15px] ring-inset",
                  reason === item.id ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line hover:ring-lilac",
                )}
              >
                <input
                  type="radio"
                  name="reason"
                  checked={reason === item.id}
                  onChange={() => setReason(item.id)}
                  className="accent-violet"
                />
                {item.label}
              </label>
            ))}
          </fieldset>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
            Anything else? <span className="sr-only">(optional)</span>
            <textarea
              rows={3}
              maxLength={500}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              className="rounded-(--radius-field) bg-white px-4 py-3 text-[15px] font-normal ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-spark"
            />
          </label>
          <FormAlert message={error} />
          <Button onClick={send} disabled={!reason} loading={sending} loadingLabel="Sending report">
            Send report
          </Button>
        </div>
      )}
    </Dialog>
  );
}
