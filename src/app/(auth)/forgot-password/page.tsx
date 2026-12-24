import type { Metadata } from "next";
import { PRIVATE_PAGE } from "@/lib/seo/site";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { ...PRIVATE_PAGE, title: "Reset your password" };

export default function ForgotPasswordPage() {
  return <ResetPasswordForm />;
}
