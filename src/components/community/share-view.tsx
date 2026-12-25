"use client";

import { clsx } from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLive } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, PageLoader, PageTitle } from "@/components/market/page-bits";
import { TextArea } from "@/components/shop/bits";
import { PhotoPicker, uploadPhotos, type PickedPhoto } from "@/components/shop/photo-picker";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { createPost } from "@/lib/firebase/community";
import { subscribeMyOrders, type MyOrder } from "@/lib/firebase/shop";
import { useProfile } from "@/stores/session-store";
import { MAX_POST_ITEMS } from "@/types/shop";
import { ItemPicker } from "./item-picker";

/** Writes a post: words, and if they like a photo, their own items or something they bought. */
export function ShareView() {
  const router = useRouter();
  const uid = useProfile()?.uid ?? null;
  const orders = useLive<MyOrder[]>(uid, subscribeMyOrders, []);
  // Set when they came here from an order.
  const [orderId, setOrderId] = useState(useSearchParams().get("order"));
  const [items, setItems] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  if (!uid) return <PageLoader label="Loading" />;
  const bought = (orders ?? []).filter((order) => order.status === "delivered" && !order.posted);

  async function post(event: React.FormEvent) {
    event.preventDefault();
    if (text.trim().length < 3) return setError("Write a few words first.");
    setPosting(true);
    setError(null);
    try {
      const [photo = null] = await uploadPhotos(photos, "community", uid!);
      const chosen = bought.find((order) => order.id === orderId);
      const { id } = await createPost({ text: text.trim(), photo, listingIds: items, orderId: chosen?.id ?? null });
      router.replace(`/community/${id}`);
    } catch (cause) {
      setError(problem(cause));
      setPosting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Write a post" tone="sky" narrow back={{ href: "/community", label: "Community" }} />
      <form noValidate onSubmit={post} className="surface flex flex-col gap-6 rounded-(--radius-panel) p-5 sm:p-7">
        <TextArea
          label="Your post"
          rows={4}
          maxLength={600}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Say what you're looking for, or what you have to offer"
          hint="Anyone can see it, even without an account. Don't include your phone number or address."
        />
        <ItemPicker label={`Add your items (optional, up to ${MAX_POST_ITEMS})`} max={MAX_POST_ITEMS} chosen={items} onChange={setItems} />
        {bought.length > 0 && (
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-ink">Is it about something you bought? (optional)</legend>
            {bought.map((order) => {
              const on = order.id === orderId;
              return (
                <label
                  key={order.id}
                  className={clsx(
                    "flex cursor-pointer items-center gap-3 rounded-xl p-2.5 ring-inset focus-within:outline-2 focus-within:outline-spark",
                    on ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line hover:ring-lilac",
                  )}
                >
                  <input type="checkbox" checked={on} onChange={() => setOrderId(on ? null : order.id)} className="size-4 shrink-0 accent-violet" />
                  <ListingPhoto src={order.product.photo} alt="" width={48} ratio={1} className="size-12 shrink-0 rounded-lg" />
                  <span className="flex min-w-0 flex-col leading-snug">
                    <span className="truncate font-semibold text-ink">{order.product.title}</span>
                    <span className="truncate text-sm text-muted">{order.brandName}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}
        <PhotoPicker label="Photo (optional)" max={1} photos={photos} onChange={setPhotos} />
        <FormAlert message={error} />
        <Button type="submit" loading={posting} loadingLabel="Posting" className="sm:w-fit">
          Post
        </Button>
      </form>
    </div>
  );
}
