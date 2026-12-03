/** Everything the Fair Price Guarantee page states about rates and tiers lives here. */
import data from "./data/gdp-per-capita.json";

/** Leave false until the owner has approved the rates and the rules (including legal review). */
export const DISCOUNTS_APPROVED: boolean = false;
export const UNCONFIRMED = "Rate To Be Confirmed";

export type TierId = "standard" | "tier1" | "tier2" | "tier3" | "review";
type Tier = { id: TierId; name: string; band: string; min: number | null; discount: number | null };

/** Proposed bands (GDP per capita, US$), to be confirmed by the owner. Discounts are not set. */
export const TIERS: Tier[] = [
  { id: "standard", name: "Standard", band: "US$30,000 and above", min: 30000, discount: null },
  { id: "tier1", name: "Tier 1", band: "US$12,000 to under 30,000", min: 12000, discount: null },
  { id: "tier2", name: "Tier 2", band: "US$4,000 to under 12,000", min: 4000, discount: null },
  { id: "tier3", name: "Tier 3", band: "Below US$4,000", min: 0, discount: null },
  { id: "review", name: "Individual Review", band: "No published figure", min: null, discount: null },
];

export const discountLabel = (t: Tier) => (DISCOUNTS_APPROVED && t.discount !== null ? `${t.discount}%` : UNCONFIRMED);

export const COUNTRIES = data.countries.map((c) => {
  const tier = c.gdp === null ? TIERS[4] : TIERS.find((t) => t.min !== null && c.gdp! >= t.min)!;
  return { ...c, tier: tier.id, tierName: tier.name, discount: discountLabel(tier) };
});

export const GDP_SOURCE = { source: data.source, retrieved: data.retrieved, updated: data.sourceUpdated };
