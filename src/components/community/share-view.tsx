"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLive } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { TextArea } from "@/components/shop/bits";
import { PhotoPicker, uploadPhotos, type PickedPhoto } from "@/components/shop/photo-picker";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { sharePurchase } from "@/lib/firebase/community";
import { subscribeMyOrders, type MyOrder } from "@/lib/firebase/shop";
import { useProfile } from "@/stores/session-store";

/** Shares an order that has arrived. */
export function ShareView() {
  const router = useRouter();
  const uid = useProfile()?.uid ?? null;
  const orders = useLive<MyOrder[]>(uid, subscribeMyOrders, []);
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  if (!orders || !uid) return <PageLoader label="Loading your orders" />;
  const ready = orders.filter((order) => order.status === "delivered" && !order.posted);
  const chosen = ready.find((order) => order.id === picked) ?? ready[0];

  async function share(event: React.FormEvent) {
    event.preventDefault();
    if (text.trim().length < 3) return setError("Write a few words about it.");
    setSharing(true);
    setError(null);
    try {
      const [photo = null] = await uploadPhotos(photos, "community", uid!);
      const { id } = await sharePurchase(chosen.id, text.trim(), photo);
      router.replace(`/community/${id}`);
    } catch (cause) {
      setError(problem(cause));
      setSharing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <BackLink href="/community" label="Community" />
      <PageTitle title="Share a purchase" />
      {/* The order leaves the list the moment it is shared, just before the page changes. */}
      {!chosen ? (
        sharing ? (
          <PageLoader label="Sharing" />
        ) : (
          <EmptyState
            title="Nothing to share yet"
            body="Once something you bought in the Shop arrives, you can show it here."
            action={
              <Link href="/shop/orders" className={buttonStyles("secondary", "sm")}>
                See my orders
              </Link>
            }
          />
        )
      ) : (
        <form noValidate onSubmit={share} className="surface flex flex-col gap-6 rounded-[18px] p-5 ring-1 ring-white sm:p-7">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-ink">What did you get?</legend>
            {ready.map((order) => (
              <label
                key={order.id}
                className={clsx("flex cursor-pointer items-center gap-4 rounded-xl p-3 ring-inset", order.id === chosen.id ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line hover:ring-lilac")}
              >
                <input type="radio" name="order" checked={order.id === chosen.id} onChange={() => setPicked(order.id)} className="sr-only" />
                <ListingPhoto src={order.product.photo} alt="" width={56} ratio={1} className="size-14 rounded-lg" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-ink">{order.product.title}</span>
                  <span className="text-sm text-muted">{order.brandName}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <PhotoPicker label="Your photo (optional)" hint="Without one, the shop's photo is used." max={1} photos={photos} onChange={setPhotos} />
          <TextArea label="What do you think of it?" rows={4} maxLength={600} value={text} onChange={(event) => setText(event.target.value)} />
          <FormAlert message={error} />
          <Button type="submit" loading={sharing} loadingLabel="Sharing" className="sm:w-fit">
            Share in Community
          </Button>
        </form>
      )}
    </div>
  );
}
