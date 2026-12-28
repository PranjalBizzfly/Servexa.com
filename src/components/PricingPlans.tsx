import Link from "next/link";
import { PLANS, PLAN_NOTE } from "@/content/plans";
import PlanGrid from "./signature/PlanGrid";
import { todayIn } from "@/lib/deals";
import ClaimedOffer from "./offers/ClaimedOffer";
import "./offers/offers.css";

/**
 * Pricing cards (Free, Pro, Customised) from src/content/plans.ts, the same on every page.
 * Each card lists, in order: name and price, key features, usage limits, included tools, support, then the button.
 * Sections with nothing confirmed are left out; a card with no details says they are not published yet.
 * claim: on the pricing page, show the offer chosen with "Claim Offer" and highlight its plan.
 * standalone: render with its own page width and padding (for pages that do not use the .bands layout).
 * roll: the pricing pages' motion (odometer prices, and the Monthly / Annual toggle once annual prices exist).
 */
export default function PricingPlans({ standalone = false, id = "plans", claim = false, roll = false }: { standalone?: boolean; id?: string; claim?: boolean; roll?: boolean }) {
  return (
    <section aria-labelledby={`${id}-h`} className={standalone ? "wrap py-16" : undefined}>
      <h2 id={`${id}-h`} className={standalone ? "text-center text-3xl font-extrabold tracking-tight" : undefined}>Plans And Pricing</h2>
      <p className={standalone ? "mx-auto mt-3 max-w-2xl text-center text-muted" : undefined}>
        Three plans: Free, Pro and Customised. The same plans and prices are shown everywhere on this site.
      </p>
      {/* After "Claim Offer": the chosen offer, re-checked for today, and the plan it applies to highlighted. */}
      {claim && <ClaimedOffer buildDay={todayIn()} />}
      <PlanGrid plans={PLANS} roll={roll} className={standalone ? "mt-10" : "mt-6"} />
      <p className={`text-center text-sm text-muted ${standalone ? "mt-8" : "!mt-6"}`}>
        {PLAN_NOTE}{" "}
        <Link href="/pricing" className="font-semibold text-accent2 underline">Pricing details</Link>
        {" · "}
        <Link href="/pricing/fair-price-guarantee" className="font-semibold text-accent2 underline">Fair Price Guarantee</Link>
      </p>
    </section>
  );
}
