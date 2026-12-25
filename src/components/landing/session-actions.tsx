"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { Icon } from "@/components/icons/icon";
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
  if (status === "ready" || status === "onboarding") return { href: "/dashboard", label: "Go to dashboard" };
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
        <span className="max-md:hidden">{member.label}</span>
        <span className="md:hidden">Dashboard</span>
      </Link>
    );
  }

  return (
    <>
      <Link href="/sign-in" className={clsx(buttonStyles("ghost", "sm"), "max-md:!px-1.5")}>
        Sign in
      </Link>
      <Link href="/sign-up" className={buttonStyles("primary", "sm")}>
        <span>
          Join<span className="max-md:hidden"> Zwyp</span>
        </span>
      </Link>
    </>
  );
}

/** The two ways in from the hero. */
export function HeroActions() {
  const member = useMemberLink();
  return (
    <>
      <Link href={member?.href ?? "/sign-up"} className={buttonStyles("inverse")}>
        {member?.label ?? "Join free"}
      </Link>
      <a href="#items" className={clsx(buttonStyles("ghost"), "!text-white hover:!bg-white/15")}>
        See what&apos;s here
        <Icon name="arrowDown" className="size-5" strokeWidth={2.2} />
      </a>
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
