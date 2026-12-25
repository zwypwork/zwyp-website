"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, ViewTransition } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, EmptyState, PageLoader } from "@/components/market/page-bits";
import { ReportDialog } from "@/components/market/report-dialog";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { fetchCheckoutInfo, openChat, subscribeBrand, subscribeProduct, type CheckoutInfo } from "@/lib/firebase/shop";
import { formatPrice } from "@/lib/market/format";
import { useSettings, useWallet } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Brand, Product } from "@/types/shop";
import { BrandScore } from "./brand-view";
import { useCheckout } from "./checkout-store";

/** Whether checkout is open; `undefined` until the server answers. */
export function useCheckoutInfo() {
  const uid = useProfile()?.uid;
  const [info, setInfo] = useState<CheckoutInfo | null>();
  useEffect(() => {
    if (!uid) return;
    let active = true;
    fetchCheckoutInfo().then(
      (result) => active && setInfo(result),
      () => active && setInfo(null),
    );
    return () => {
      active = false;
    };
  }, [uid]);
  return info;
}

export function ProductView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const product = useLive<Product | null>(id, subscribeProduct, null);
  const brand = useLive<Brand | null>(product?.brandId ?? null, subscribeBrand, null);
  const profile = useProfile();
  const [photo, setPhoto] = useState(0);
  const [reporting, setReporting] = useState(false);

  if (product === undefined || !profile) return <PageLoader label="Loading product" />;
  if (!product || product.status === "removed") {
    return (
      <>
        <BackLink href="/shop" label="Shop" />
        <EmptyState title="This product isn't available" body="The brand may have taken it down." />
      </>
    );
  }

  return (
    <>
      <BackLink href="/shop" label="Shop" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <div className="flex flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <ViewTransition name={`product-${product.id}`} share="morph" default="none">
            <span className="block overflow-hidden rounded-t-(--radius-panel) border-b-[10px] border-rani bg-white">
              <ListingPhoto src={product.photos[photo] ?? null} alt={product.title} width={720} ratio={1} priority className="w-full" />
            </span>
          </ViewTransition>
          {product.photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-1 scrollbar-none">
              {product.photos.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setPhoto(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={index === photo}
                  className={clsx("shrink-0 overflow-hidden rounded-xl", index === photo ? "ring-2 ring-violet" : "opacity-70 hover:opacity-100")}
                >
                  <ListingPhoto src={url} alt="" width={76} ratio={1} className="size-19" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[clamp(1.95rem,4.6vw,3.1rem)] leading-[1.04] tracking-[-0.01em] text-balance break-words text-ink-violet">{product.title}</h1>
            <Link href={`/shop/brands/${product.brandId}`} className="flex w-fit flex-wrap items-center gap-x-3 text-[15px] font-semibold text-violet hover:underline">
              {product.brandName}
              {brand && <BrandScore brand={brand} />}
            </Link>
            <p className="mt-2 w-fit rotate-[-1.5deg] rounded-lg bg-marigold px-3.5 py-1 font-display text-[1.75rem] text-ink-violet tabular-nums">{formatPrice(product.price)}</p>
          </div>

          {product.brandId === profile.uid ? (
            <Link href={`/shop/sell/products/${product.id}`} className={buttonStyles("secondary", "md")}>
              <Icon name="pencil" className="size-[18px]" />
              Edit your product
            </Link>
          ) : (
            <Buy product={product} brand={brand} />
          )}

          <dl className="flex flex-col gap-4 border-t border-line pt-6 text-[15px]">
            {product.description && <Fact label="About it" value={product.description} />}
            <Fact
              label="Getting it"
              value={[
                product.fulfilment.includes("ship") && (product.shippingFee ? `Delivery for ${formatPrice(product.shippingFee)}` : "Free delivery"),
                product.fulfilment.includes("pickup") && `Pick up from ${product.pickupAddress}`,
              ]
                .filter(Boolean)
                .join("\n")}
            />
            <Fact label="Returns" value={product.returnPolicy} />
          </dl>

          {product.brandId !== profile.uid && (
            <button type="button" onClick={() => setReporting(true)} className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger">
              <Icon name="flag" className="size-4" />
              Report this product
            </button>
          )}
        </div>
      </div>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} targetType="product" targetId={product.id} targetLabel={product.title} />
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-semibold text-ink">{label}</dt>
      <dd className="max-w-[60ch] leading-relaxed whitespace-pre-line text-ink/85">{value}</dd>
    </div>
  );
}

function Buy({ product, brand }: { product: Product; brand: Brand | null | undefined }) {
  const router = useRouter();
  const wallet = useWallet();
  const { coinsPerRupee, maxCoinPercent } = useSettings();
  const info = useCheckoutInfo();
  const [wantedQuantity, setQuantity] = useState(1);
  const [wantedOff, setOff] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  const quantity = Math.max(1, Math.min(wantedQuantity, product.stock));
  const itemTotal = product.price * quantity;
  const have = wallet?.available ?? 0;
  const allowed = Math.floor((itemTotal * Math.min(product.coinPercent, maxCoinPercent)) / 100);
  // The slider moves in whole rupees, so coins are never wasted on rounding.
  const most = Math.min(allowed, Math.floor(have / coinsPerRupee));
  const off = Math.min(wantedOff, most);
  const closed = info === undefined ? undefined : !info?.open || !brand?.canSell || brand.status !== "approved";

  async function chat() {
    setOpening(true);
    setError(null);
    try {
      router.push(`/shop/chats/${(await openChat(product.brandId)).id}`);
    } catch (cause) {
      setError(problem(cause));
      setOpening(false);
    }
  }

  return (
    <section aria-label="Buy" className="surface flex flex-col gap-6 rounded-(--radius-panel) p-5 sm:p-6">
      {product.stock === 0 ? (
        <p className="font-semibold text-ink">Sold out for now</p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[15px] font-medium text-ink">
              Quantity
              {product.stock <= 5 && <span className="ml-2 text-sm text-[#8a4b00]">Only {product.stock} left</span>}
            </span>
            <span className="flex items-center gap-1 rounded-lg bg-white ring-1 ring-line">
              <Step label="One fewer" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} sign="−" />
              <span className="w-7 text-center font-semibold tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <Step label="One more" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= Math.min(10, product.stock)} sign="+" />
            </span>
          </div>

          {allowed > 0 && (
            <div className="flex flex-col gap-2">
              <label htmlFor="coins" className="flex justify-between gap-4 text-[15px] font-medium text-ink">
                Coins used
                <span className="tabular-nums">
                  {off * coinsPerRupee} <span className="text-muted">of {most * coinsPerRupee}</span>
                </span>
              </label>
              <input
                id="coins"
                type="range"
                min={0}
                max={Math.max(most, 1)}
                value={off}
                disabled={most === 0}
                onChange={(event) => setOff(Number(event.target.value))}
                aria-valuetext={`${off * coinsPerRupee} coins, ${off} rupees off`}
                className="h-8 w-full accent-violet disabled:opacity-40"
              />
              <p className="text-sm text-muted">
                {most === 0
                  ? `You have ${have} coins. ${coinsPerRupee} coins take ₹1 off.`
                  : `This item takes up to ${allowed * coinsPerRupee} coins. You have ${have}.`}
              </p>
            </div>
          )}

          <p className="flex items-baseline justify-between gap-4 border-t border-line pt-4 text-[15px]">
            <span className="text-ink">You pay by UPI</span>
            <span className="text-xl font-semibold text-ink tabular-nums">{formatPrice(itemTotal - off)}</span>
          </p>
        </>
      )}
      {closed && product.stock > 0 && (
        <p className="rounded-(--radius-field) bg-[#fff0d1] px-4 py-3 text-sm text-[#8a4b00]">
          {info?.open ? "This brand can't take orders yet." : "Checkout opens soon."} You can message the brand in the meantime.
        </p>
      )}
      <FormAlert message={error} />
      <div className="flex flex-wrap gap-3">
        {product.stock > 0 && (
          <Button
            disabled={closed !== false}
            onClick={() => {
              useCheckout.setState({ productId: product.id, quantity, coins: off * coinsPerRupee });
              router.push(`/shop/products/${product.id}/checkout`);
            }}
            className="flex-1"
          >
            Buy now
          </Button>
        )}
        <Button variant="secondary" onClick={chat} loading={opening} loadingLabel="Opening chat" leading={<Icon name="chat" className="size-[18px]" />}>
          Chat with brand
        </Button>
      </div>
    </section>
  );
}

function Step({ label, sign, onClick, disabled }: { label: string; sign: string; onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="grid size-10 place-items-center rounded-lg text-lg text-violet hover:bg-mist disabled:text-muted/50">
      {sign}
    </button>
  );
}
