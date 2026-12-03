"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { authErrorMessage, sendPasswordReset } from "@/lib/firebase/auth";
import { resetSchema, type ResetValues } from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    try {
      await sendPasswordReset(email);
      setSentTo(email);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  });

  return (
    <div className="flex flex-col gap-7">
      <Link
        href="/sign-in"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-violet"
      >
        <Icon name="arrowLeft" className="size-4" />
        Back to sign in
      </Link>

      <AnimatePresence mode="wait" initial={false}>
        {sentTo ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-5"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-mist text-violet">
              <Icon name="mail" className="size-7" draw />
            </span>
            <AuthHeading title="Check your inbox">
              If an account uses {sentTo}, a link to reset the password is on its way. It can take a
              minute or two to arrive.
            </AuthHeading>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0, y: -8 }} className="flex flex-col gap-7">
            <AuthHeading title="Reset your password">
              Enter the email you signed up with and we&apos;ll send you a reset link.
            </AuthHeading>
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
              <FormAlert message={formError} />
              <TextField
                label="Email"
                icon="mail"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                error={errors.email?.message}
                {...register("email")}
              />
              <Button type="submit" block loading={isSubmitting} loadingLabel="Sending link">
                Send reset link
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
