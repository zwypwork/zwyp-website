import Link from "next/link";
import { ListingPhoto } from "@/components/market/listing-photo";
import { askingFor } from "@/lib/market/format";
import type { PublicListing } from "@/lib/server/public-listings";

/** Items up right now, written into the page itself. Opening one asks visitors to sign in, then takes them to it. */
export function LiveItems({ items, title }: { items: PublicListing[]; title: string }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-[clamp(1.5rem,3.4vw,2.2rem)] leading-tight text-ink-violet">{title}</h2>
      <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/listings/${item.id}`} prefetch={false} rel="nofollow" className="hang">
              <svg aria-hidden viewBox="0 0 100 24" preserveAspectRatio="none" className="hang-rope">
                <path d="M0 2Q50 24 100 2" fill="none" stroke="var(--color-lilac)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="hang-swing">
                <svg aria-hidden viewBox="0 0 14 38" className="hang-cord !-top-[25px]">
                  <path d="M7 1C2 12 3 26 7 36 11 26 12 12 7 1Z" fill="none" stroke="var(--color-ink-violet)" strokeWidth="1.6" />
                </svg>
                <span aria-hidden className="hang-eyelet" />
                <span className="hang-face flex-1">
                  <ListingPhoto src={item.photo} alt={item.title} width={300} ratio={1} className="w-full" />
                  <span className={`h-2 band-${item.type ?? "swap"}`} />
                  <span className="flex flex-col gap-0.5 px-3 pt-2.5 pb-3">
                    <span className="line-clamp-2 leading-snug font-bold text-ink">{item.title}</span>
                    <span className="line-clamp-1 text-sm text-ink/80">{askingFor(item)}</span>
                    {item.place && <span className="truncate text-[13px] text-muted">{item.place}</span>}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
