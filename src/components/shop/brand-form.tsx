"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLive } from "@/components/market/hooks";
import { BackLink, PageLoader, PageTitle } from "@/components/market/page-bits";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { problem } from "@/lib/firebase/api";
import { fetchBrandContact, saveBrand, subscribeBrand, type BrandContact, type BrandDraft } from "@/lib/firebase/shop";
import { useProfile, useSessionUser } from "@/stores/session-store";
import type { Brand } from "@/types/shop";
import { TextArea } from "./bits";
import { pickedFrom, PhotoPicker, uploadPhotos } from "./photo-picker";

/** Changes a shop's details. */
export function BrandDetailsView() {
  const uid = useProfile()?.uid ?? null;
  const brand = useLive<Brand | null>(uid, subscribeBrand, null);
  const [contact, setContact] = useState<BrandContact | null>();
  const router = useRouter();

  useEffect(() => {
    if (!uid) return;
    fetchBrandContact(uid).then(setContact, () => setContact(null));
  }, [uid]);

  if (brand === undefined || contact === undefined) return <PageLoader />;
  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageTitle title="Shop details" tone="rani" narrow back={{ href: "/shop/sell", label: "My shop" }} />
      <BrandForm brand={brand} contact={contact} onSaved={() => router.push("/shop/sell")} />
    </div>
  );
}

type Errors = Partial<Record<keyof BrandDraft, string>>;
const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function check(draft: BrandDraft): Errors {
  const errors: Errors = {};
  if (draft.name.trim().length < 2) errors.name = "Add your brand's name.";
  if (draft.about.trim().length < 10) errors.about = "Say a little more about what you sell.";
  if (draft.city.trim().length < 2) errors.city = "Add your city.";
  if (draft.contactName.trim().length < 2) errors.contactName = "Add your full name.";
  if (!/^[6-9]\d{9}$/.test(draft.phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (!/^\S+@\S+\.\S+$/.test(draft.email)) errors.email = "Enter a working email.";
  if (draft.gstin && !GSTIN.test(draft.gstin)) errors.gstin = "A GSTIN has 15 letters and numbers.";
  return errors;
}

export function BrandForm({ brand, contact, onSaved }: { brand: Brand | null; contact: BrandContact | null; onSaved?: () => void }) {
  const profile = useProfile()!;
  const email = useSessionUser()?.email ?? "";
  const [draft, setDraft] = useState<BrandDraft>({
    name: brand?.name ?? "",
    about: brand?.about ?? "",
    logoUrl: brand?.logoUrl ?? null,
    city: brand?.city ?? profile.location?.cityName ?? "",
    contactName: contact?.contactName ?? profile.displayName,
    phone: contact?.phone ?? "",
    email: contact?.email ?? email,
    gstin: contact?.gstin ?? null,
  });
  const [logo, setLogo] = useState(() => pickedFrom(brand?.logoUrl ? [brand.logoUrl] : []));
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const found = check(draft);
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const [logoUrl = null] = await uploadPhotos(logo, "shop", profile.uid);
      await saveBrand({ ...draft, logoUrl });
      onSaved?.();
    } catch (cause) {
      setError(problem(cause));
    } finally {
      setSaving(false);
    }
  }

  const field = (key: Exclude<keyof BrandDraft, "logoUrl">) => ({
    value: draft[key] ?? "",
    error: errors[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft({ ...draft, [key]: event.target.value }),
  });

  return (
    <form noValidate onSubmit={save} className="surface flex flex-col gap-6 rounded-(--radius-panel) p-5 sm:p-7">
      <TextField
        label="Brand name"
        maxLength={40}
        hint={brand?.status === "approved" ? "If you change the name, we check your shop again before it can sell." : undefined}
        {...field("name")}
      />
      <TextArea label="What do you make or sell?" rows={3} maxLength={300} {...field("about")} />
      <PhotoPicker label="Logo (optional)" max={1} photos={logo} onChange={setLogo} />
      <TextField label="City" maxLength={60} {...field("city")} />

      <div className="flex flex-col gap-5 border-t border-line pt-6">
        <div>
          <h2 className="font-semibold text-ink">For the Zwyp team only</h2>
          <p className="text-sm text-muted">We use this to check your brand and to set up your payments. Shoppers don&apos;t see it.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label="Your full name" autoComplete="name" maxLength={60} {...field("contactName")} />
          <TextField label="Mobile number" type="tel" inputMode="numeric" maxLength={10} {...field("phone")} />
          <TextField label="Email" type="email" maxLength={200} {...field("email")} />
          <TextField
            label="GSTIN (optional)"
            maxLength={15}
            value={draft.gstin ?? ""}
            error={errors.gstin}
            onChange={(event) => setDraft({ ...draft, gstin: event.target.value.trim().toUpperCase() || null })}
          />
        </div>
      </div>
      <FormAlert message={error} />
      <Button type="submit" loading={saving} loadingLabel="Saving" className="sm:w-fit">
        {brand ? "Save details" : "Send application"}
      </Button>
    </form>
  );
}
