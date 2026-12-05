"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { buttonStyles } from "@/components/ui/button-styles";
import { useProfile, useSessionStatus, useSessionUser } from "@/stores/session-store";

/**
 * Calls to action on the public home page. Visitors are invited to sign up or
 * sign in; members get a way back into their own account instead. Until the
 * session resolves, the signed-out version is shown, which is also what the
 * prerendered page contains.
 */
function useMemberLink() {
  const status = useSessionStatus();
  if (status === "ready") return { href: "/dashboard", label: "Go to dashboard" };
  if (status === "onboarding") return { href: "/onboarding", label: "Finish setting up" };
  return null;
}

export function HeaderActions() {
  const member = useMemberLink();
  const profile = useProfile();
  const user = useSessionUser();

  if (member) {
    const name = profile?.displayName || user?.displayName || "";
    return (
      <Link href={member.href} className={clsx(buttonStyles("secondary", "sm"), "gap-2.5 pl-1.5")}>
        <Avatar name={name || "?"} src={profile?.photoUrl ?? user?.photoUrl} size={28} className="!rounded-lg" />
        {member.label}
      </Link>
    );
  }

  return (
    <>
      <Link href="/sign-in" className={buttonStyles("ghost", "sm")}>
        Sign in
      </Link>
      <Link href="/sign-up" className={buttonStyles("primary", "sm")}>
        Join Zwyp
      </Link>
    </>
  );
}

export function HeroActions() {
  const member = useMemberLink();

  if (member) {
    return (
      <>
        <Link href={member.href} className={buttonStyles("primary")}>
          {member.label}
        </Link>
        {member.href === "/dashboard" && (
          <Link href="/feed" className={buttonStyles("secondary")}>
            Browse items near you
          </Link>
        )}
      </>
    );
  }

  return (
    <>
      <Link href="/sign-up" className={buttonStyles("primary")}>
        Get started
      </Link>
      <Link href="/sign-in" className={buttonStyles("secondary")}>
        Sign in
      </Link>
    </>
  );
}

export function ClosingActions() {
  const member = useMemberLink();

  if (member) {
    return (
      <Link href={member.href} className={buttonStyles("inverse")}>
        {member.label}
      </Link>
    );
  }

  return (
    <>
      <Link href="/sign-up" className={buttonStyles("inverse")}>
        Create your account
      </Link>
      <Link href="/sign-in" className={clsx(buttonStyles("ghost"), "!text-white hover:!bg-white/10")}>
        Sign in
      </Link>
    </>
  );
}
