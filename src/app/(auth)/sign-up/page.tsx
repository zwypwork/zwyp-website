import { SignUpForm } from "@/components/auth/sign-up-form";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/sign-up",
  title: "Create your account",
  description: "Join Zwyp free and list the first thing you want to swap or give away. It takes about a minute.",
});

export default function SignUpPage() {
  return <SignUpForm />;
}
