/** Everything the Fair Price Guarantee page states about rates and tiers lives here. */
import data from "./data/gdp-per-capita.json";

/** Leave false until the owner has approved the rates and the rules (including legal review). */
export const DISCOUNTS_APPROVED: boolean = false;
export const UNCONFIRMED = "Rate To Be Confirmed";

export type TierId = "standard" | "tier-1" | "tier-2" | "tier-3" | "review";
export type Tier = { id: TierId; label: string; minGdp: number | null; maxGdp: number | null; discount: number | null };

/** Proposed bands (GDP per capita, US$), to be confirmed by the owner. No discount has been set. */
export const TIERS: Tier[] = [
  { id: "standard", label: "Standard", minGdp: 30000, maxGdp: null, discount: null },
  { id: "tier-1", label: "Tier 1", minGdp: 12000, maxGdp: 30000, discount: null },
  { id: "tier-2", label: "Tier 2", minGdp: 4000, maxGdp: 12000, discount: null },
  { id: "tier-3", label: "Tier 3", minGdp: 0, maxGdp: 4000, discount: null },
  { id: "review", label: "Individual Review", minGdp: null, maxGdp: null, discount: null },
];

export const tierById = (id: TierId) => TIERS.find((t) => t.id === id)!;

/** What the page shows for a tier's rate. Never a percentage until the rates are approved. */
export const rateLabel = (t: Tier) => (DISCOUNTS_APPROVED && t.discount !== null ? (t.discount === 0 ? "List price" : `${t.discount}% off`) : UNCONFIRMED);

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const bandLabel = (t: Tier) =>
  t.minGdp === null ? "No published GDP per capita" : t.maxGdp === null ? `GDP per capita ${usd.format(t.minGdp)} and above` : t.minGdp === 0 ? `GDP per capita below ${usd.format(t.maxGdp)}` : `${usd.format(t.minGdp)} to under ${usd.format(t.maxGdp)}`;

export type CountryRow = { code: string; name: string; region: string; gdp: number | null; year: string | null; tier: TierId };

export const COUNTRIES: CountryRow[] = data.countries.map((c) => ({
  code: c.code,
  name: c.name,
  region: c.region,
  gdp: c.gdp,
  year: c.year,
  tier: c.gdp === null ? "review" : TIERS.find((t) => t.minGdp !== null && c.gdp! >= t.minGdp)!.id,
}));

export const GDP_SOURCE = { source: data.source, retrieved: data.retrieved, updated: data.sourceUpdated };
