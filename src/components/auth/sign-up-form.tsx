"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { OrDivider, SocialSignIn } from "@/components/auth/social-sign-in";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { authErrorMessage, signUpWithEmail } from "@/lib/firebase/auth";
import { signUpSchema, type SignUpValues } from "@/lib/validation/auth";

export function SignUpForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [socialBusy, setSocialBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    setFormError(null);
    try {
      await signUpWithEmail(name, email, password);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  });

  return (
    <div className="flex flex-col gap-7">
      <AuthHeading title="Start swapping">
        Create your account, tell us what you&apos;re after, and we&apos;ll show you who has it.
      </AuthHeading>

      <SocialSignIn disabled={isSubmitting} onBusyChange={setSocialBusy} onError={setFormError} />
      <OrDivider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormAlert message={formError} />
        <TextField
          label="Your name"
          icon="user"
          autoComplete="name"
          placeholder="Aarav Mehta"
          error={errors.name?.message}
          {...register("name")}
        />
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
        <TextField
          label="Password"
          icon="lock"
          revealable
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register("password")}
        />
        <Button type="submit" block loading={isSubmitting} loadingLabel="Creating your account" disabled={socialBusy}>
          Create account
        </Button>
        <p className="text-center text-[13px] leading-relaxed text-muted">
          By creating an account you agree to the{" "}
          <Link href="/terms" className="font-semibold text-ink underline underline-offset-4 hover:text-violet">
            Terms of service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold text-ink underline underline-offset-4 hover:text-violet">
            Privacy policy
          </Link>
          .
        </p>
      </form>

      <p className="text-center text-[15px] text-muted">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-violet underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
