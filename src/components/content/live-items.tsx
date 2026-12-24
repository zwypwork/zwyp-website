import Link from "next/link";
import { ListingPhoto } from "@/components/market/listing-photo";
import { askingFor } from "@/lib/market/format";
import type { PublicListing } from "@/lib/server/public-listings";

/** Items up right now, written into the page itself. Opening one asks visitors to sign in, then takes them to it. */
export function LiveItems({ items, title }: { items: PublicListing[]; title: string }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-[clamp(1.7rem,3.4vw,2.3rem)] leading-tight text-ink-violet">{title}</h2>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/listings/${item.id}`} prefetch={false} rel="nofollow" className="group block rounded-xl">
              <ListingPhoto src={item.photo} alt={item.title} width={300} ratio={1} className="w-full rounded-xl" />
              <p className="mt-2.5 truncate font-semibold text-ink group-hover:text-violet">{item.title}</p>
              <p className="truncate text-sm text-muted">{askingFor(item)}</p>
              {item.place && <p className="truncate text-[13px] text-muted">{item.place}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
