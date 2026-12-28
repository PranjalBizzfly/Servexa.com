"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { dealHref, dealsOn, DEALS_PATH, longDate } from "@/lib/deals";
import { POPUP_MODE, POPUP_SEEN_KEY } from "@/lib/offers";
import { useDeals } from "./shared";
import { useFloatLift } from "../useFloatLift";
import Icon from "../Icon";
import CopyCode from "./CopyCode";
import { OfferArt } from "../art/Art";
import "./offers.css";

/** In development the Next.js "N" indicator sits bottom-left: the button sits above it there. */
const DEV_GAP = process.env.NODE_ENV === "development" ? 52 : 0;

/**
 * The first live deal from the shared list (src/content/deals.ts or the offers API), on every page (rendered once in
 * the root layout):
 * - On the home page it opens by itself shortly after the page loads. POPUP_MODE (src/lib/offers.ts) decides once
 *   per session or on every visit.
 * - A floating Offers button in the bottom-left corner reopens it at any time, on any page.
 * The popup closes with the X, a click outside or Escape. With no live deal, neither appears.
 */
export default function DealPopup({ buildDay }: { buildDay: string }) {
  const pathname = usePathname();
  const { today, deals } = useDeals(buildDay);
  const offer = dealsOn(today, { deals, upcoming: 0 })[0] ?? null;
  const slug = offer?.slug ?? null;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const lift = useFloatLift();

  // on the home page, open it by itself once there is a live deal
  useEffect(() => {
    if (!slug || pathname !== "/") return;
    if (POPUP_MODE === "session") {
      try { if (sessionStorage.getItem(POPUP_SEEN_KEY)) return; } catch { return; }
    }
    const t = setTimeout(() => {
      back.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      if (POPUP_MODE === "session") try { sessionStorage.setItem(POPUP_SEEN_KEY, "1"); } catch {}
    }, 1200);
    return () => clearTimeout(t);
  }, [pathname, slug]);

  useEffect(() => {
    if (!open) return;
    const el = box.current;
    el?.querySelector<HTMLElement>(".of-modal-x")?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
      if (e.key !== "Tab" || !el) return;
      // keep focus inside the dialog
      const items = [...el.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      back.current?.focus?.();
    };
  }, [open]);

  if (!offer) return null;
  const close = () => setOpen(false);
  const reopen = (e: React.MouseEvent<HTMLButtonElement>) => { back.current = e.currentTarget; setOpen(true); };

  return (
    <>
      {/* kept in the page while the popup is open (hidden), so focus can return to it on close */}
      <button type="button" className="of-fab" hidden={open} onClick={reopen} aria-haspopup="dialog" aria-label={`View live offer: ${offer.title}, ${offer.terms.discount}`} style={{ bottom: `calc(${lift + DEV_GAP}px + var(--of-fab-gap))` }}>
          {/* Offers mark: a gift box with a ribbon and bow, in two tones of white */}
          <svg viewBox="0 0 32 32" aria-hidden="true" className="of-fab-ic">
            <path className="of-g-bow" d="M16 9.2c-1.6-3.9-5.6-5.4-7.3-3.4-1.5 1.8.4 3.9 3.3 3.9H16Zm0 0c1.6-3.9 5.6-5.4 7.3-3.4 1.5 1.8-.4 3.9-3.3 3.9H16Z" />
            <rect className="of-g-lid" x="4.5" y="10" width="23" height="6" rx="1.8" />
            <path className="of-g-box" d="M6.5 16.6h19v9.2a2.2 2.2 0 0 1-2.2 2.2H8.7a2.2 2.2 0 0 1-2.2-2.2Z" />
            <path className="of-g-rib" d="M14 10h4v18h-4z" />
          </svg>
          <span className="of-fab-dot" aria-hidden="true">{offer.terms.short.length <= 4 ? offer.terms.short : "%"}</span>
          <span className="of-fab-tip" aria-hidden="true">View Active Offer</span>
      </button>

      {open && (
        <div className="of-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div ref={box} className="of-modal" role="dialog" aria-modal="true" aria-labelledby="of-modal-h" aria-describedby="of-modal-d">
            <button type="button" className="of-modal-x" onClick={close} aria-label="Close offer"><Icon name="close" className="h-4 w-4" /></button>
            <div className="of-modal-top">
              <div className="of-modal-tags">
                <span className="of-discount">{offer.terms.discount}</span>
                <span className="of-live"><i aria-hidden="true" /> Live offer{offer.sample && " · Sample"}</span>
              </div>
              <OfferArt />
            </div>
            <div className="of-modal-body">
              <h2 id="of-modal-h">{offer.title}</h2>
              <p id="of-modal-d">{offer.summary}</p>
              {offer.terms.code && <CopyCode code={offer.terms.code} />}
              <p className="of-valid"><Icon name="calendar" className="h-4 w-4" /> Valid until <time dateTime={offer.endDate}>{longDate(offer.endDate)}</time></p>
              <div className="of-modal-btns">
                <Link href={dealHref(offer.slug)} className="btn btn-primary" onClick={close}>See Offer <Icon name="arrow" className="h-4 w-4" /></Link>
                <Link href={DEALS_PATH} className="btn btn-ghost" onClick={close}>All Offers</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
