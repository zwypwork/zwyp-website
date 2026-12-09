"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";

type StepFrameProps = {
  title: string;
  description: string;
  children: ReactNode;
  error?: string | null;
  continueLabel?: string;
  canContinue: boolean;
  saving: boolean;
  onContinue: () => void;
  onBack?: () => void;
};

/** Shared heading and footer actions for every onboarding step. */
export function StepFrame({
  title,
  description,
  children,
  error,
  continueLabel = "Continue",
  canContinue,
  saving,
  onContinue,
  onBack,
}: StepFrameProps) {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-[2.15rem] leading-[1.1] text-ink-violet text-balance sm:text-[2.6rem]">
          {title}
        </h1>
        <p className="text-pretty text-[15px] leading-relaxed text-muted sm:text-base">{description}</p>
      </header>

      {children}

      <div className="sticky bottom-0 -mx-5 flex flex-col gap-3 rounded-b-[18px] bg-white/90 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <FormAlert message={error} />
        <div className="flex items-center gap-3">
          {onBack && (
            <Button
              variant="secondary"
              onClick={onBack}
              disabled={saving}
              aria-label="Back"
              className="!px-0 w-13"
            >
              <Icon name="arrowLeft" />
            </Button>
          )}
          <Button
            block
            onClick={onContinue}
            disabled={!canContinue}
            loading={saving}
            loadingLabel="Saving"
            className="flex-1"
          >
            {continueLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
