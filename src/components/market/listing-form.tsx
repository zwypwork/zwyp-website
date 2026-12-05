"use client";

/* eslint-disable @next/next/no-img-element -- local previews and CDN-sized photos */
import { clsx } from "clsx";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { LocationPicker } from "@/components/profile/location-picker";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { CATEGORIES } from "@/lib/data/categories";
import { createListing, updateListing } from "@/lib/firebase/listings";
import { CONDITIONS, LISTING_TYPES } from "@/lib/market/format";
import { uploadListingPhoto } from "@/lib/media/listing-photos";
import { sizedPhoto } from "@/lib/media/photos";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/utils/image";
import { useProfile } from "@/stores/session-store";
import type { Listing, ListingCondition, ListingType } from "@/types/market";
import type { UserLocation, UserProfile } from "@/types/user";
import { PageLoader } from "./page-bits";

const MAX_PHOTOS = 6;

type Photo = { key: string; url: string | null; file: File | null; preview: string };

type Errors = Partial<Record<"photos" | "title" | "categoryId" | "wantInReturn" | "price" | "location", string>>;

/** Add or edit a listing. Photos upload to Cloudinary when the form is saved. */
export function ListingForm({ listing }: { listing?: Listing }) {
  const profile = useProfile();
  // Wait for the profile, so the location defaults to the member's own area.
  if (!profile) return <PageLoader />;
  return <ListingFormFields listing={listing} profile={profile} />;
}

function ListingFormFields({ listing, profile }: { listing?: Listing; profile: UserProfile }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const descriptionId = useId();

  const [photos, setPhotos] = useState<Photo[]>(
    () => listing?.photos.map((url) => ({ key: url, url, file: null, preview: sizedPhoto(url, 320, 320) })) ?? [],
  );
  const [title, setTitle] = useState(listing?.title ?? "");
  const [categoryId, setCategoryId] = useState(listing?.categoryId ?? "");
  const [condition, setCondition] = useState<ListingCondition>(listing?.condition ?? "good");
  const [type, setType] = useState<ListingType>(listing?.type ?? "swap");
  const [wantInReturn, setWantInReturn] = useState(listing?.wantInReturn ?? "");
  const [price, setPrice] = useState(listing?.price ? String(listing.price) : "");
  const [location, setLocation] = useState<UserLocation | null>(listing?.location ?? profile.location ?? null);
  const [description, setDescription] = useState(listing?.description ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState<"active" | "draft" | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  // Release local previews when photos are removed or the form closes.
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const created = previews.current;
    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const editingLocked = listing && !["draft", "active", "paused"].includes(listing.status);

  function addFiles(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - photos.length;
    const accepted: Photo[] = [];
    let rejected = false;
    for (const file of Array.from(files).slice(0, room)) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
        rejected = true;
        continue;
      }
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      accepted.push({ key: preview, url: null, file, preview });
    }
    setPhotos((current) => [...current, ...accepted]);
    setErrors((current) => ({
      ...current,
      photos: rejected ? "Use JPG, PNG or WebP photos under 10 MB." : undefined,
    }));
  }

  function removePhoto(key: string) {
    setPhotos((current) => current.filter((photo) => photo.key !== key));
  }

  function makeCover(key: string) {
    setPhotos((current) => {
      const photo = current.find((item) => item.key === key);
      return photo ? [photo, ...current.filter((item) => item.key !== key)] : current;
    });
  }

  function validate(): Errors {
    const next: Errors = {};
    if (photos.length === 0) next.photos = "Add at least one photo.";
    if (title.trim().length < 3) next.title = "Give it a name of at least 3 characters.";
    if (!categoryId) next.categoryId = "Pick a category.";
    if (type !== "sell" && wantInReturn.trim().length < 2) next.wantInReturn = "Say what you'd swap it for.";
    const amount = Number(price);
    if (type !== "swap" && (!Number.isInteger(amount) || amount < 1)) next.price = "Enter a price in whole rupees.";
    if (!location) next.location = "Choose where the item is.";
    return next;
  }

  async function save(status: "active" | "draft") {
    const found = validate();
    setErrors(found);
    setFormError(null);
    if (Object.values(found).some(Boolean)) return;

    setSaving(status);
    try {
      const urls: string[] = [];
      let uploaded = 0;
      const pending = photos.filter((photo) => !photo.url).length;
      for (const photo of photos) {
        if (photo.url) {
          urls.push(photo.url);
          continue;
        }
        uploaded += 1;
        setProgress(`Uploading photo ${uploaded} of ${pending}`);
        urls.push(await uploadListingPhoto(profile.uid, photo.file!));
      }
      setProgress("Saving");

      const draft = {
        title,
        description,
        categoryId,
        condition,
        type,
        wantInReturn: type === "sell" ? null : wantInReturn,
        price: type === "swap" ? null : Number(price),
        photos: urls,
        location: location!,
      };

      if (listing) {
        const nextStatus = editingLocked ? undefined : status === "active" && listing.status === "paused" ? "paused" : status;
        await updateListing(listing.id, profile, draft, nextStatus);
        router.push(`/listings/${listing.id}`);
      } else {
        const id = await createListing(profile, draft, status);
        router.push(status === "draft" ? "/profile" : `/listings/${id}`);
      }
    } catch (error) {
      console.error("Saving listing failed", error);
      setFormError(
        error instanceof Error && error.message.includes("Cloudinary")
          ? "A photo didn't upload. Check your connection and try again."
          : "Your listing wasn't saved. Check your connection and try again.",
      );
      setSaving(null);
      setProgress(null);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save("active");
      }}
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14"
    >
      <section aria-labelledby="photos-heading" className="flex flex-col gap-4">
        <div>
          <h2 id="photos-heading" className="font-semibold text-ink">
            Photos
          </h2>
          <p className="text-[13px] text-muted">Up to 6. The first one is the cover.</p>
        </div>
        <ul className="grid grid-cols-3 gap-3">
          {photos.map((photo, index) => (
            <li key={photo.key} className="group relative overflow-hidden rounded-2xl bg-mist">
              <img src={photo.preview} alt={`Photo ${index + 1}`} className="aspect-square w-full object-cover" />
              {index === 0 ? (
                <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-ink-violet">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(photo.key)}
                  className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-violet opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  Make cover
                </button>
              )}
              <button
                type="button"
                onClick={() => removePhoto(photo.key)}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-ink/70 text-white hover:bg-ink"
              >
                <Icon name="close" className="size-4" />
              </button>
            </li>
          ))}
          {photos.length < MAX_PHOTOS && (
            <li>
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className={clsx(
                  "flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed text-sm font-semibold transition-colors",
                  errors.photos ? "border-danger/50 text-danger" : "border-lilac text-violet hover:bg-mist/60",
                )}
              >
                <Icon name="camera" className="size-6" />
                Add photos
              </button>
            </li>
          )}
        </ul>
        <input
          ref={fileInput}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          hidden
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        {errors.photos && <p className="text-[13px] text-danger">{errors.photos}</p>}
      </section>

      <div className="flex flex-col gap-7">
        {editingLocked && (
          <p className="rounded-(--radius-field) bg-marigold/15 px-4 py-3 text-sm text-[#7a4f00]">
            This item is part of a deal, so its status can&apos;t change here. You can still fix its details.
          </p>
        )}

        <TextField
          label="What is it?"
          placeholder="e.g. Yamaha acoustic guitar"
          value={title}
          maxLength={80}
          onChange={(event) => setTitle(event.target.value)}
          error={errors.title}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-sm font-medium text-ink">
            Category
          </label>
          <select
            id="category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={clsx(
              "h-13 rounded-(--radius-field) bg-white px-4 text-[15px] text-ink ring-1 ring-inset outline-none focus:ring-2 focus:ring-spark",
              errors.categoryId ? "ring-danger/60" : "ring-line hover:ring-lilac",
            )}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          {errors.categoryId && <p className="text-[13px] text-danger">{errors.categoryId}</p>}
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium text-ink">Condition</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CONDITIONS.map((item) => (
              <ChoiceCard
                key={item.id}
                name="condition"
                selected={condition === item.id}
                onSelect={() => setCondition(item.id)}
                label={item.label}
                hint={item.hint}
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium text-ink">How do you want to trade it?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {LISTING_TYPES.map((item) => (
              <ChoiceCard
                key={item.id}
                name="type"
                selected={type === item.id}
                onSelect={() => setType(item.id)}
                label={item.label}
                hint={item.hint}
              />
            ))}
          </div>
        </fieldset>

        {type !== "sell" && (
          <TextField
            label="What would you swap it for?"
            placeholder="e.g. a road bike or a film camera"
            value={wantInReturn}
            maxLength={200}
            onChange={(event) => setWantInReturn(event.target.value)}
            error={errors.wantInReturn}
          />
        )}

        {type !== "swap" && (
          <TextField
            label="Price (₹)"
            inputMode="numeric"
            placeholder="e.g. 4500"
            value={price}
            onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, "").slice(0, 8))}
            error={errors.price}
            hint="Buyers pay in person at the meet-up."
          />
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">Where is it?</span>
          <LocationPicker value={location} onChange={setLocation} />
          {errors.location && <p className="text-[13px] text-danger">{errors.location}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={descriptionId} className="text-sm font-medium text-ink">
            Details <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id={descriptionId}
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Age, size, what's included, any flaws."
            className="rounded-(--radius-field) bg-white px-4 py-3 text-[15px] text-ink ring-1 ring-line ring-inset outline-none placeholder:text-muted/70 hover:ring-lilac focus:ring-2 focus:ring-spark"
          />
        </div>

        <FormAlert message={formError} />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
          {(!listing || listing.status === "draft") && (
            <Button
              variant="secondary"
              disabled={saving !== null}
              loading={saving === "draft"}
              loadingLabel={progress ?? "Saving"}
              onClick={() => save("draft")}
            >
              Save as draft
            </Button>
          )}
          <Button type="submit" disabled={saving !== null} loading={saving === "active"} loadingLabel={progress ?? "Saving"} className="sm:min-w-48">
            {listing && listing.status !== "draft" ? "Save changes" : "Publish listing"}
          </Button>
          {progress && (
            <p role="status" className="text-sm text-muted">
              {progress}…
            </p>
          )}
        </div>
      </div>
    </form>
  );
}

function ChoiceCard({
  name,
  selected,
  onSelect,
  label,
  hint,
}: {
  name: string;
  selected: boolean;
  onSelect: () => void;
  label: string;
  hint: string;
}) {
  return (
    <label
      className={clsx(
        "flex cursor-pointer flex-col gap-0.5 rounded-2xl px-3.5 py-3 ring-inset transition-[box-shadow,background-color]",
        selected ? "bg-mist ring-2 ring-violet" : "bg-white ring-1 ring-line hover:ring-lilac",
      )}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="sr-only" />
      <span className="text-sm font-semibold text-ink-violet">{label}</span>
      <span className="text-xs leading-snug text-muted">{hint}</span>
    </label>
  );
}
