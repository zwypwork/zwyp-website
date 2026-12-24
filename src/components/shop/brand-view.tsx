"use client";

import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { BackLink, EmptyState, PageLoader } from "@/components/market/page-bits";
import { RatingStars } from "@/components/market/rating-stars";
import { ReportDialog } from "@/components/market/report-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { problem } from "@/lib/firebase/api";
import { openChat, subscribeBrand, subscribeBrandProducts, subscribeBrandReviews } from "@/lib/firebase/shop";
import { timeAgo } from "@/lib/market/format";
import { useProfile } from "@/stores/session-store";
import type { Brand, BrandReview, Product } from "@/types/shop";
import { ProductGrid } from "./bits";

export function BrandScore({ brand }: { brand: Brand }) {
  if (brand.rating.count === 0) return null;
  const average = Math.round((brand.rating.sum / brand.rating.count) * 10) / 10;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
      <RatingStars value={average} />
      {average} from {brand.rating.count}
    </span>
  );
}

/** A brand's own page: who they are, what they sell and what buyers say. */
export function BrandView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const brand = useLive<Brand | null>(id, subscribeBrand, null);
  const products = useLive<Product[]>(id, subscribeBrandProducts, []);
  const reviews = useLive<BrandReview[]>(id, subscribeBrandReviews, []);
  const profile = useProfile();
  const router = useRouter();
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (brand === undefined || !profile) return <PageLoader label="Loading brand" />;
  if (!brand) {
    return (
      <>
        <BackLink href="/shop" label="Shop" />
        <EmptyState title="This brand isn't available" body="It may still be waiting for approval." />
      </>
    );
  }

  async function chat() {
    setError(null);
    try {
      router.push(`/shop/chats/${(await openChat(id)).id}`);
    } catch (cause) {
      setError(problem(cause));
    }
  }

  const written = (reviews ?? []).filter((review) => review.text);
  return (
    <div className="flex flex-col gap-10">
      <div>
        <BackLink href="/shop" label="Shop" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={brand.name} src={brand.logoUrl} size={96} />
          <div className="flex flex-1 flex-col gap-1">
            <h1 className="font-display text-[2.2rem] leading-tight text-ink-violet">{brand.name}</h1>
            <p className="flex flex-wrap items-center gap-x-3 text-[15px] text-muted">
              {brand.city}
              <BrandScore brand={brand} />
            </p>
            <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-ink/85">{brand.about}</p>
          </div>
          {id !== profile.uid && (
            <Button variant="secondary" size="sm" onClick={chat} leading={<Icon name="chat" className="size-[18px]" />}>
              Chat with brand
            </Button>
          )}
        </div>
        <FormAlert message={error} />
      </div>

      {products?.length ? <ProductGrid products={products} /> : products && <EmptyState title="Nothing for sale right now" body="Come back later to see what they add." />}

      {written.length > 0 && (
        <section aria-labelledby="reviews-heading" className="flex flex-col gap-4">
          <h2 id="reviews-heading" className="font-display text-[1.6rem] text-ink-violet">
            What buyers say
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {written.map((review) => (
              <li key={review.id} className="flex flex-col gap-1.5 py-4 first:pt-0">
                <span className="flex flex-wrap items-center gap-3 text-sm">
                  <RatingStars value={review.stars} />
                  <span className="font-semibold text-ink">{review.buyerName}</span>
                  <span className="text-muted">
                    {review.productTitle}, {timeAgo(review.createdAt)}
                  </span>
                </span>
                <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink/85">{review.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {id !== profile.uid && (
        <button type="button" onClick={() => setReporting(true)} className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger">
          <Icon name="flag" className="size-4" />
          Report this brand
        </button>
      )}
      <ReportDialog open={reporting} onClose={() => setReporting(false)} targetType="brand" targetId={id} targetLabel={brand.name} />
    </div>
  );
}
