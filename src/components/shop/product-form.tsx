"use client";

import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { useLive } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { SHOP_CATEGORIES } from "@/lib/data/categories";
import { problem } from "@/lib/firebase/api";
import { saveProduct, subscribeBrand, subscribeProduct } from "@/lib/firebase/shop";
import { formatPrice } from "@/lib/market/format";
import { useSettings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Brand, Fulfilment, Product, ProductDraft } from "@/types/shop";
import { TextArea } from "./bits";
import { pickedFrom, PhotoPicker, uploadPhotos } from "./photo-picker";

export function NewProductView() {
  const uid = useProfile()?.uid ?? null;
  const brand = useLive<Brand | null>(uid, subscribeBrand, null);
  if (brand === undefined || !uid) return <PageLoader />;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Add a product" tone="rani" narrow back={{ href: "/shop/sell", label: "My shop" }} />
      {brand?.status === "approved" ? (
        <ProductForm uid={uid} />
      ) : (
        <EmptyState title="Your shop isn't approved yet" body="You can add products once the Zwyp team has checked your brand." />
      )}
    </div>
  );
}

export function EditProductView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const uid = useProfile()?.uid ?? null;
  const product = useLive<Product | null>(id, subscribeProduct, null);
  if (product === undefined || !uid) return <PageLoader />;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Edit product" tone="rani" narrow back={{ href: "/shop/sell", label: "My shop" }} />
      {product && product.brandId === uid ? (
        <ProductForm uid={uid} product={product} />
      ) : (
        <EmptyState title="This product isn't yours" body="Open your shop to see the products you sell." />
      )}
    </div>
  );
}

type Errors = Partial<Record<keyof ProductDraft, string>>;

function ProductForm({ uid, product }: { uid: string; product?: Product }) {
  const router = useRouter();
  const { maxCoinPercent, commissionPercent } = useSettings();
  const [photos, setPhotos] = useState(() => pickedFrom(product?.photos ?? []));
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [coinPercent, setCoinPercent] = useState(String(Math.min(product?.coinPercent ?? maxCoinPercent, maxCoinPercent)));
  const [fulfilment, setFulfilment] = useState<Fulfilment[]>(product?.fulfilment ?? ["ship"]);
  const [shippingFee, setShippingFee] = useState(String(product?.shippingFee ?? 0));
  const [pickupAddress, setPickupAddress] = useState(product?.pickupAddress ?? "");
  const [returnPolicy, setReturnPolicy] = useState(product?.returnPolicy ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /** A whole number between the two, or `null`. */
  const whole = (value: string, min: number, max: number) => (/^\d+$/.test(value.trim()) && Number(value) >= min && Number(value) <= max ? Number(value) : null);
  const amount = whole(price, 10, 100_000);
  const share = whole(coinPercent, 0, maxCoinPercent);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const found: Errors = {};
    if (photos.length === 0) found.photos = "Add at least one photo.";
    if (title.trim().length < 3) found.title = "Give it a name of at least 3 characters.";
    if (!categoryId) found.categoryId = "Pick a category.";
    if (amount === null) found.price = "Enter a whole price from ₹10 to ₹1,00,000.";
    if (whole(stock, 0, 10_000) === null) found.stock = "Enter how many you have.";
    if (share === null) found.coinPercent = `Enter a number from 0 to ${maxCoinPercent}.`;
    if (fulfilment.length === 0) found.fulfilment = "Choose at least one.";
    if (fulfilment.includes("ship") && whole(shippingFee, 0, 2000) === null) found.shippingFee = "Enter a fee from ₹0 to ₹2,000.";
    if (fulfilment.includes("pickup") && pickupAddress.trim().length < 10) found.pickupAddress = "Add the full address.";
    if (returnPolicy.trim().length < 5) found.returnPolicy = "Tell shoppers how returns work.";
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await saveProduct(product?.id ?? null, {
        photos: await uploadPhotos(photos, "shop", uid),
        title: title.trim(),
        description: description.trim(),
        categoryId,
        price: amount!,
        stock: Number(stock),
        coinPercent: share!,
        fulfilment,
        shippingFee: fulfilment.includes("ship") ? Number(shippingFee) : 0,
        pickupAddress: fulfilment.includes("pickup") ? pickupAddress.trim() : null,
        returnPolicy: returnPolicy.trim(),
      });
      router.push("/shop/sell");
    } catch (cause) {
      setError(problem(cause));
      setSaving(false);
    }
  }

  const toggle = (option: Fulfilment) =>
    setFulfilment((current) => (current.includes(option) ? current.filter((item) => item !== option) : [...current, option].sort().reverse() as Fulfilment[]));

  return (
    <form noValidate onSubmit={save} className="surface flex flex-col gap-6 rounded-(--radius-panel) p-5 sm:p-7">
      <PhotoPicker label="Photos" hint="Up to 6. The first one shows in the Shop." max={6} photos={photos} onChange={setPhotos} error={errors.photos} />
      <TextField label="Product name" maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} error={errors.title} />
      <TextArea
        label="Description (optional)"
        rows={4}
        maxLength={1500}
        placeholder="Size, material, what's in the box."
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <div>
        <Select
          label="Category"
          showLabel
          size="md"
          placeholder="Choose a category"
          value={categoryId}
          onChange={setCategoryId}
          invalid={Boolean(errors.categoryId)}
          options={SHOP_CATEGORIES.map((category) => ({ value: category.id, label: category.label }))}
        />
        {errors.categoryId && <p className="mt-1.5 text-[13px] text-danger">{errors.categoryId}</p>}
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <TextField label="Price (₹)" inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value)} error={errors.price} />
        <TextField label="In stock" inputMode="numeric" value={stock} onChange={(event) => setStock(event.target.value)} error={errors.stock} />
        <TextField label="Payable in coins (%)" inputMode="numeric" value={coinPercent} onChange={(event) => setCoinPercent(event.target.value)} error={errors.coinPercent} />
      </div>
      <p className="-mt-2 text-sm leading-relaxed text-muted">
        {amount !== null && share !== null && share > 0
          ? `Shoppers can pay up to ${formatPrice(Math.floor((amount * share) / 100))} of this in coins. That part is a discount from you.`
          : "The coin part is a discount from you, so set it to 0 if you don't want to offer it."}{" "}
        Zwyp keeps {commissionPercent}% of the price of each sale.
      </p>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium text-ink">How do shoppers get it?</legend>
        <label className="flex items-center gap-3 text-[15px]">
          <input type="checkbox" checked={fulfilment.includes("ship")} onChange={() => toggle("ship")} className="size-5 accent-violet" />
          We deliver it
        </label>
        {fulfilment.includes("ship") && (
          <TextField label="Delivery fee (₹)" inputMode="numeric" value={shippingFee} onChange={(event) => setShippingFee(event.target.value)} error={errors.shippingFee} hint="0 for free delivery" className="ml-8 max-w-48" />
        )}
        <label className="flex items-center gap-3 text-[15px]">
          <input type="checkbox" checked={fulfilment.includes("pickup")} onChange={() => toggle("pickup")} className="size-5 accent-violet" />
          They pick it up
        </label>
        {fulfilment.includes("pickup") && (
          <TextArea label="Pickup address" rows={2} maxLength={300} value={pickupAddress} onChange={(event) => setPickupAddress(event.target.value)} error={errors.pickupAddress} className="ml-8" />
        )}
        {errors.fulfilment && <p className="text-[13px] text-danger">{errors.fulfilment}</p>}
      </fieldset>

      <TextArea
        label="Returns"
        rows={2}
        maxLength={300}
        placeholder="e.g. Returns within 7 days if unused. We pay for the return."
        value={returnPolicy}
        onChange={(event) => setReturnPolicy(event.target.value)}
        error={errors.returnPolicy}
      />
      <FormAlert message={error} />
      <Button type="submit" loading={saving} loadingLabel="Saving" className="sm:w-fit">
        {product ? "Save changes" : "Add to the Shop"}
      </Button>
    </form>
  );
}
