"use client";

import { clsx } from "clsx";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { useLive } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { BackLink, EmptyState, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { problem } from "@/lib/firebase/api";
import { placeOrder, subscribeProduct } from "@/lib/firebase/shop";
import { formatPrice } from "@/lib/market/format";
import { useSettings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { UserProfile } from "@/types/user";
import type { Address, Fulfilment, Product } from "@/types/shop";
import { Lines, priceRows } from "./bits";
import { useCheckout } from "./checkout-store";

export function CheckoutView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const product = useLive<Product | null>(id, subscribeProduct, null);
  const profile = useProfile();
  if (product === undefined || !profile) return <PageLoader />;
  return (
    <>
      <BackLink href={`/shop/products/${id}`} label="Back to the product" />
      <PageTitle title="Checkout" />
      {product && product.status === "active" ? (
        <Form product={product} profile={profile} />
      ) : (
        <EmptyState title="This product isn't available" body="The brand may have taken it down." />
      )}
    </>
  );
}

type Errors = Partial<Record<keyof Address, string>>;

function check(address: Address): Errors {
  const errors: Errors = {};
  if (address.name.trim().length < 2) errors.name = "Who is it for?";
  if (!/^[6-9]\d{9}$/.test(address.phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (address.line1.trim().length < 5) errors.line1 = "Add your house number and street.";
  if (address.city.trim().length < 2) errors.city = "Add your city.";
  if (!/^[1-9]\d{5}$/.test(address.pincode)) errors.pincode = "Enter a 6-digit PIN code.";
  return errors;
}

function Form({ product, profile }: { product: Product; profile: UserProfile }) {
  const router = useRouter();
  const choice = useCheckout();
  const { coinsPerRupee } = useSettings();
  // Opened directly, without choosing on the product page: one item, no coins.
  const { quantity, coins } = choice.productId === product.id ? choice : { quantity: 1, coins: 0 };
  const [fulfilment, setFulfilment] = useState<Fulfilment>(product.fulfilment[0]);
  const [address, setAddress] = useState<Address>({
    name: profile.displayName,
    phone: "",
    line1: "",
    line2: "",
    city: profile.location?.cityName ?? "",
    pincode: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const totals = {
    itemTotal: product.price * quantity,
    quantity,
    coinsUsed: coins,
    coinValue: coins / coinsPerRupee,
    shippingFee: fulfilment === "ship" ? product.shippingFee : 0,
    fulfilment,
  };
  const payable = totals.itemTotal + totals.shippingFee - totals.coinValue;

  async function place(event: React.FormEvent) {
    event.preventDefault();
    const found = fulfilment === "ship" ? check(address) : {};
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;
    setPlacing(true);
    try {
      const order = await placeOrder({ productId: product.id, quantity, coins, fulfilment, address: fulfilment === "ship" ? address : null });
      useCheckout.setState({ productId: null, quantity: 1, coins: 0 });
      router.replace(`/shop/orders/${order.id}`);
    } catch (cause) {
      setError(problem(cause));
      setPlacing(false);
    }
  }

  const field = (key: keyof Address) => ({
    value: address[key],
    error: errors[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setAddress({ ...address, [key]: event.target.value }),
  });

  return (
    <form noValidate onSubmit={place} className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
      <div className="surface flex flex-col gap-6 rounded-[18px] p-5 ring-1 ring-white sm:p-7">
        {product.fulfilment.length > 1 && (
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="mb-2 text-sm font-medium text-ink">How do you want to get it?</legend>
            {(["ship", "pickup"] as const).map((option) => (
              <label
                key={option}
                className={clsx("flex cursor-pointer flex-col rounded-xl px-4 py-3 ring-inset", fulfilment === option ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line hover:ring-lilac")}
              >
                <input type="radio" name="fulfilment" checked={fulfilment === option} onChange={() => setFulfilment(option)} className="sr-only" />
                <span className="font-semibold text-ink-violet">{option === "ship" ? "Delivery" : "Pick up"}</span>
                <span className="text-sm text-muted">{option === "ship" && product.shippingFee ? formatPrice(product.shippingFee) : "Free"}</span>
              </label>
            ))}
          </fieldset>
        )}
        {fulfilment === "pickup" ? (
          <p className="text-[15px] leading-relaxed text-ink">
            Pick it up from {product.brandName} at {product.pickupAddress}. They&apos;ll tell you when it&apos;s ready.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <TextField label="Full name" autoComplete="name" maxLength={60} {...field("name")} />
            <TextField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} {...field("phone")} />
            <TextField label="House number and street" autoComplete="address-line1" maxLength={120} className="sm:col-span-2" {...field("line1")} />
            <TextField label="Area or landmark (optional)" autoComplete="address-line2" maxLength={120} className="sm:col-span-2" {...field("line2")} />
            <TextField label="City" autoComplete="address-level2" maxLength={60} {...field("city")} />
            <TextField label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} {...field("pincode")} />
          </div>
        )}
      </div>

      <section aria-label="Your order" className="surface flex flex-col gap-5 rounded-[18px] p-5 ring-1 ring-white sm:p-7 lg:sticky lg:top-28">
        <div className="flex items-center gap-4">
          <ListingPhoto src={product.photos[0] ?? null} alt="" width={64} ratio={1} className="size-16 rounded-lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{product.title}</p>
            <p className="text-sm text-muted">{product.brandName}</p>
          </div>
        </div>
        <Lines rows={priceRows(totals)} total={{ label: "You pay by UPI", value: formatPrice(payable)! }} />
        <FormAlert message={error} />
        <Button type="submit" loading={placing} loadingLabel="Placing your order">
          Continue to payment
        </Button>
        <p className="text-sm text-muted">
          We hold the item for 15 minutes while you pay. {product.brandName} handles delivery and returns: {product.returnPolicy}
        </p>
      </section>
    </form>
  );
}
