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
import { authErrorMessage, signInWithEmail } from "@/lib/firebase/auth";
import { signInSchema, type SignInValues } from "@/lib/validation/auth";

export function SignInForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [socialBusy, setSocialBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

  // Navigation happens in the session gate once Firebase reports the new user.
  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(null);
    try {
      await signInWithEmail(email, password);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  });

  return (
    <div className="flex flex-col gap-7">
      <AuthHeading title="Welcome back">Sign in to pick up your swaps where you left them.</AuthHeading>

      <SocialSignIn disabled={isSubmitting} onBusyChange={setSocialBusy} onError={setFormError} />
      <OrDivider />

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
        <div className="flex flex-col gap-2">
          <TextField
            label="Password"
            icon="lock"
            revealable
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Link
            href="/forgot-password"
            className="self-end text-sm font-medium text-violet underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" block loading={isSubmitting} loadingLabel="Signing in" disabled={socialBusy}>
          Sign in
        </Button>
      </form>

      <p className="text-center text-[15px] text-muted">
        New to Zwyp?{" "}
        <Link href="/sign-up" className="font-semibold text-violet underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
