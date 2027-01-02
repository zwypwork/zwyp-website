"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Dialog } from "@/components/market/dialog";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { DELETED, deleteMyAccount } from "@/lib/firebase/account";
import { problem } from "@/lib/firebase/api";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useSessionUser } from "@/stores/session-store";

const never = () => () => {};

/** The button on the delete page: asks once more, then closes the account. */
export function DeleteAccount() {
  const user = useSessionUser();
  const [asking, setAsking] = useState(false);
  const [working, setWorking] = useState(false);
  const done = useSyncExternalStore(never, () => window.location.hash === DELETED, () => false);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setWorking(true);
    setError(null);
    try {
      // Opens this page afresh, signed out.
      await deleteMyAccount();
    } catch (caught) {
      setError(problem(caught, "Your account wasn't deleted. Check your connection and try again."));
      setWorking(false);
    }
  }

  if (done && !user) {
    return (
      <p role="status" className="font-semibold text-success">
        Your account is deleted. Thanks for trying Zwyp.
      </p>
    );
  }

  if (!user) {
    return (
      <Button
        className="self-start"
        onClick={() => {
          rememberReturnTo("/delete-account");
          router.push("/sign-in");
        }}
      >
        Sign in to delete your account
      </Button>
    );
  }

  return (
    <>
      <p>
        You&apos;re signed in{user.email ? <> as <strong className="break-all">{user.email}</strong></> : null}.
      </p>
      <Button variant="danger" className="self-start" onClick={() => setAsking(true)}>
        Delete my account
      </Button>
      <Dialog open={asking} onClose={() => !working && setAsking(false)} title="Delete your account?">
        <p className="text-[15px] leading-relaxed text-ink">
          Your profile, items, posts, messages and coins go for good, and any open deals are called off. This can&apos;t be undone.
        </p>
        <FormAlert message={error} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setAsking(false)} disabled={working}>
            Keep my account
          </Button>
          <Button variant="danger" onClick={remove} loading={working} loadingLabel="Deleting your account">
            Delete for good
          </Button>
        </div>
      </Dialog>
    </>
  );
}
