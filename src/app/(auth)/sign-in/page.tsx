import { SignInForm } from "@/components/auth/sign-in-form";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/sign-in",
  title: "Sign in",
  description: "Sign in to Zwyp to swap things with people near you, reply to listings and chat.",
});

export default function SignInPage() {
  return <SignInForm />;
}
