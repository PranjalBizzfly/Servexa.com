"use client";
import Link from "next/link";
import { toTitleCase as T } from "@/lib/title";
import { dealHref, footerDeals, shortDate } from "@/lib/deals";
import { useDeals } from "./offers/shared";

/**
 * The footer's Deals And Offers list, from the shared deal list: 1-2 live deals, then 2-3 upcoming ones
 * (FOOTER_LIMITS in src/lib/deals.ts). Each name opens the deal's own page. Pages are pre-rendered, so the server's
 * day is only the build day: hydration uses that same day (no mismatch), then the browser's IST day.
 */
export default function FooterDeals({ buildDay, linkClass }: { buildDay: string; linkClass: string }) {
  const { today, deals } = useDeals(buildDay);
  const items = footerDeals(today, deals);

  if (!items.length) return <p className="mt-4 text-[13px] leading-[21px] text-[var(--ft-muted)]">No offers right now.</p>;
  // One line per deal: the name, then a pill. Live: "LIVE until 30 Dec". Upcoming: "UPCOMING 31 Dec".
  return (
    <ul className="mt-4 space-y-1.5">
      {items.map((d) => (
        <li key={d.slug} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <Link className={`${linkClass} max-w-full`} href={dealHref(d.slug)}>{T(d.title)}</Link>
          {d.status === "live" ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ft-live-bg)] px-2 py-0.5 text-[10px] leading-none text-[var(--ft-live-ink)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ft-live-dot)]" aria-hidden="true" />
              <span className="font-extrabold uppercase tracking-wider">Live</span>
              <span className="font-semibold">until <time dateTime={d.endDate}>{shortDate(d.endDate)}</time></span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ft-chip)] px-2 py-0.5 text-[10px] leading-none text-[var(--ft-muted-2)]">
              <span className="font-extrabold uppercase tracking-wider">Upcoming</span>
              <span className="font-semibold"><time dateTime={d.startDate}>{shortDate(d.startDate)}</time></span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
