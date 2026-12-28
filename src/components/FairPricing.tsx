import Link from "next/link";
import { COUNTRIES, TIERS, GDP_SOURCE } from "@/content/fair-price";
import { Sec } from "./Flow";
import Icon from "./Icon";
import "./fair-pricing.css";

/**
 * Pricing page, right under the plan cards: a short, honest summary of the Fair Price Guarantee, modelled on
 * linkit.gg's block. Every line comes from what the Fair Price Guarantee page already states (src/content/fair-price.ts);
 * rates are still to be confirmed, so no discount or billing promise is made here.
 */
export default function FairPricing() {
  const bands = TIERS.filter((t) => t.minGdp !== null).length;
  const cards = [
    { icon: "database", title: `${COUNTRIES.length} Countries Indexed`, text: `Each country is placed in a proposed tier using its GDP per capita, as published by the ${GDP_SOURCE.source.split(",")[0]}.` },
    { icon: "user", title: "Based On Your Primary Country", text: "The tier follows the business's primary country, not where an individual user happens to sign in from." },
    { icon: "chart", title: "Transparent Formula", text: `${bands} published GDP per capita bands decide the tier, and the full country table is open to everyone.` },
    { icon: "shield", title: "Confirmed In Writing", text: "The primary country is verified first, and no rate applies until it has been confirmed to you in writing." },
  ];
  return (
    <Sec id="fair-pricing" kicker="Fair Price Guarantee" title="Fair & Transparent Pricing" intro="Frubia is setting up country-based pricing using World Bank GDP per capita. Discount rates are still to be confirmed.">
      <ul className="fp-cards">
        {cards.map((c) => (
          <li key={c.title} className="fp-card">
            <span className="fp-ic"><Icon name={c.icon} className="h-5 w-5" /></span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </li>
        ))}
      </ul>
      <Link href="/pricing/fair-price-guarantee" className="fp-link">
        Find Your Country <Icon name="arrow" className="h-4 w-4" />
      </Link>
    </Sec>
  );
}
