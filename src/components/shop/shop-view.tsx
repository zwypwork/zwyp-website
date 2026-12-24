"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { EmptyState } from "@/components/market/page-bits";
import { ListingGridSkeleton } from "@/components/market/listing-grid";
import { buttonStyles } from "@/components/ui/button-styles";
import { SHOP_CATEGORIES, categoryLabel } from "@/lib/data/categories";
import { subscribeBrand, subscribeShop } from "@/lib/firebase/shop";
import { useBlocked } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Brand, Product } from "@/types/shop";
import { ProductGrid } from "./bits";

const watchShop = (_: string, onChange: (products: Product[]) => void, onError: (error: Error) => void) => subscribeShop(onChange, onError);

/** Shop home: search, categories and products from approved brands. */
export function ShopView() {
  const products = useLive<Product[] | null>("shop", watchShop, null);
  const profile = useProfile();
  const mine = useLive<Brand | null>(profile?.uid ?? null, subscribeBrand, null);
  const blocked = useBlocked();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const query = useDeferredValue(search).toLowerCase().split(/\s+/).filter(Boolean);

  const open = products?.filter((product) => !blocked.has(product.brandId));
  const used = SHOP_CATEGORIES.filter((item) => open?.some((product) => product.categoryId === item.id));
  const shown = open
    ?.filter((product) => !category || product.categoryId === category)
    .filter((product) => {
      const text = `${product.title} ${product.brandName} ${product.description} ${categoryLabel(product.categoryId)}`.toLowerCase();
      return query.every((word) => text.includes(word));
    })
    .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.3rem] leading-[1.05] text-ink-violet sm:text-[3rem]">Shop</h1>
          <p className="mt-1 text-[15px] text-muted">New things from brands we&apos;ve checked. Use your coins to pay less.</p>
        </div>
        <nav aria-label="Shop" className="flex flex-wrap gap-2">
          <Link href="/shop/orders" className={buttonStyles("secondary", "sm")}>
            <Icon name="box" className="size-[18px]" />
            My orders
          </Link>
          <Link href="/shop/chats" className={buttonStyles("secondary", "sm")}>
            <Icon name="chat" className="size-[18px]" />
            Messages
          </Link>
          <Link href="/shop/sell" className={buttonStyles("secondary", "sm")}>
            <Icon name="bag" className="size-[18px]" />
            {mine ? "My shop" : "Sell as a brand"}
          </Link>
        </nav>
      </div>

      <div className="flex flex-col gap-3">
        <label className="relative flex h-13 items-center rounded-(--radius-field) bg-white shadow-card ring-1 ring-line ring-inset focus-within:ring-2 focus-within:ring-spark">
          <span className="sr-only">Search the shop</span>
          <Icon name="search" className="pointer-events-none absolute left-4 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products and brands"
            className="h-full w-full rounded-(--radius-field) bg-transparent pr-4 pl-12 text-[15px] outline-none placeholder:text-muted/70"
          />
        </label>
        {used.length > 1 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-none">
            {[{ id: null, label: "All" }, ...used].map((item) => (
              <button
                key={item.id ?? "all"}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={clsx(
                  "h-9 shrink-0 rounded-lg px-4 text-sm font-semibold transition-colors",
                  category === item.id ? "bg-violet text-white" : "bg-white text-ink ring-1 ring-line ring-inset hover:ring-lilac",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {products === null ? (
        <EmptyState title="The shop didn't load" body="Check your connection, then reload the page." />
      ) : !shown ? (
        <ListingGridSkeleton count={8} columns="shelf" />
      ) : shown.length > 0 ? (
        <ProductGrid products={shown} />
      ) : open?.length ? (
        <EmptyState title="Nothing matches" body="Try another word or category." />
      ) : (
        <EmptyState
          title="No products yet"
          body="Brands are joining now. If you make or sell something, apply and be one of the first."
          action={
            <Link href="/shop/sell" className={buttonStyles("primary", "sm")}>
              {mine ? "Go to my shop" : "Sell as a brand"}
            </Link>
          }
        />
      )}
    </div>
  );
}
