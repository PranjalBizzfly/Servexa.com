// The single source of truth for Frubia's live and upcoming deals.
//
// Everything that shows a deal reads this list (through src/lib/deals.ts and the useDeals hook): the footer's
// Deals and Offers block, the offers popup, the Pricing page's Deals & Offers section, the hub at
// /pricing/deals_and_offers and each offer page at /pricing/deals_and_offers/<offer_slug>.
//
// BACKEND: once the offers API exists, set NEXT_PUBLIC_OFFERS_API (see src/lib/offers.ts). Its records replace this
// list everywhere, so offers added or removed in the admin appear on the site with no code change.
//
// SAMPLE TERMS: Frubia has not published approved offer terms yet. Every deal below has `sample: true`, and the UI
// labels its discount, code and conditions "Sample" wherever they appear. Replace `terms` with the approved wording
// and set `sample: false` when a deal is confirmed.
//
// Dates follow each occasion's public calendar date and repeat every year. Times are IST (src/lib/deals.ts).
// Relative-import friendly and free of Node APIs, so plain node tests and client components can use it.

/** A calendar day as YYYY-MM-DD. String comparison orders these correctly. */
export type Day = string;
export type Window = { startDate: Day; endDate: Day };
export type PlanId = "free" | "pro" | "customised";

/** The look of a deal's voucher art: each deal has its own, so the pages do not repeat one motif. */
export type DealArt = "gift" | "box" | "vault" | "ticket";

export type DealTerms = {
  /** Headline perk, e.g. "25% off Pro". */
  discount: string;
  /** Short form for small badges, e.g. "25%". */
  short: string;
  plan: PlanId;
  /** How the perk applies to billing, e.g. "Monthly billing, first 3 months". */
  billing: string;
  /** Code to enter at signup or give to sales. */
  code?: string;
  eligibility: string;
  verification: string;
  /** Exact conditions, one per line. */
  conditions: string[];
};

export type Deal = {
  /** URL segment, lowercase snake_case: /pricing/deals_and_offers/<slug>. */
  slug: string;
  title: string;
  badge: "Holiday" | "Seasonal";
  /** The deal's window in a given year. May end in the next year. */
  window: (year: number) => Window;
  /** One line, for cards and the footer. */
  summary: string;
  /** The hero's value proposition. */
  valueProp: string;
  terms: DealTerms;
  /** Redemption steps, in order. */
  steps: { title: string; text: string }[];
  /** Advice for buyers before they claim (general guidance, not company facts). */
  guidance: { title: string; body: string[] }[];
  faq: { q: string; a: string }[];
  art: DealArt;
  /** true: the terms are samples, not approved offers. Always labelled "Sample" in the UI. */
  sample: boolean;
};

// ---- calendar helpers (UTC arithmetic on plain days, so no timezone can shift a date) ----
const pad = (n: number) => String(n).padStart(2, "0");
const toDay = (d: Date): Day => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const fixed = (m: number, d: number, m2 = m, d2 = d, nextYearEnd = false) => (y: number): Window => ({
  startDate: toDay(day(y, m, d)),
  endDate: toDay(day(nextYearEnd ? y + 1 : y, m2, d2)),
});

/** The same three steps for every deal: the claim goes through the Pricing page, then signup or sales. */
const steps = (code?: string) => [
  { title: "Open the offer", text: "Choose Claim Offer on this page while the offer is live. It opens the plan on the Pricing page with the offer attached." },
  { title: code ? "Keep the code" : "Note the offer", text: code ? `The code ${code} is saved for this browser session. Enter it when you sign up if it is not filled in.` : "Mention the offer when you sign up or talk to sales." },
  { title: "Confirm with sales", text: "Signup does not apply codes automatically yet, so the sales team confirms the offer on your workspace before billing." },
];

const SAMPLE_FAQ = { q: "Are these the final offer terms?", a: "No. The discount, code and conditions on this page are samples until Frubia publishes approved offer terms." };

export const DEALS: Deal[] = [
  {
    slug: "christmas_offer",
    title: "Christmas Offer",
    badge: "Holiday",
    window: fixed(12, 1, 12, 25),
    summary: "A festive discount on the Pro plan through Advent, for teams setting up before the holidays.",
    valueProp: "Move your support team to Pro before the holidays and pay less for the first three months.",
    terms: {
      discount: "25% off Pro",
      short: "25%",
      plan: "pro",
      billing: "Monthly billing: the first 3 billing months",
      code: "XMAS25",
      eligibility: "New Frubia workspaces that start a Pro plan between 1 and 25 December.",
      verification: "Applied once the workspace owner confirms their email address. One use per workspace.",
      conditions: ["New workspaces only.", "Cannot be combined with another offer.", "The standard Pro price applies from the fourth month."],
    },
    steps: steps("XMAS25"),
    guidance: [
      { title: "Plan around absences", body: ["List who will approve, configure and train, and when each is available. Postpone migration if cover is thin.", "A quiet period can help testing only if someone is actually there."] },
      { title: "Keep proof", body: ["Save the offer text, order confirmation and renewal date before leaving for the break.", "Set a reminder after the holidays to check seats, billing and whether the setup was completed."] },
    ],
    faq: [
      SAMPLE_FAQ,
      { q: "Can a licence be given as a gift?", a: "Only where the licence terms permit transfer or gifting." },
      { q: "What if help is unavailable during the holiday?", a: "Check support hours before buying and delay activation if that is allowed." },
    ],
    art: "gift",
    sample: true,
  },
  {
    slug: "boxing_day_offer",
    title: "Boxing Day Offer",
    badge: "Holiday",
    window: fixed(12, 26),
    summary: "One day only: extra months on annual Pro billing, on 26 December.",
    valueProp: "Switch to annual Pro billing on Boxing Day and get two extra months on the first year.",
    terms: {
      discount: "2 months free on annual Pro",
      short: "+2 mo",
      plan: "pro",
      billing: "Annual billing, paid upfront: 14 months for the price of 12",
      code: "BOXING2M",
      eligibility: "New or existing workspaces moving to annual Pro billing on 26 December.",
      verification: "The extra months are added after the first annual payment clears.",
      conditions: ["Annual billing only.", "One use per workspace.", "Months are added to the first term only."],
    },
    steps: steps("BOXING2M"),
    guidance: [
      { title: "Resist the leftover logic", body: ["A sale after Christmas is not a reason to spend an unused allowance carelessly. Return to your requirements list and compare.", "Skipping an offer is a valid outcome."] },
      { title: "Confirm after the break", body: ["Check that the account belongs to the organisation, the invoice is correct and a second administrator exists.", "Record the renewal date while the purchase is fresh."] },
    ],
    faq: [
      SAMPLE_FAQ,
      { q: "Do Boxing Day prices apply worldwide?", a: "Do not assume so. Check the stated regions." },
      { q: "Is a digital subscription returnable like goods?", a: "Rules and seller terms differ. Read the refund conditions first." },
    ],
    art: "box",
    sample: true,
  },
  {
    slug: "year_end_clearance_offer",
    title: "Year-End Clearance Offer",
    badge: "Seasonal",
    window: fixed(12, 27, 12, 30),
    summary: "A discount on the first year of annual Pro for Free workspaces that upgrade before 31 December.",
    valueProp: "Upgrade from Free to annual Pro before the year closes and save on your first year.",
    terms: {
      discount: "20% off the first year of Pro",
      short: "20%",
      plan: "pro",
      billing: "Annual billing: the first 12 months",
      code: "YEAREND20",
      eligibility: "Workspaces on the Free plan that upgrade to annual Pro between 27 and 30 December.",
      verification: "Sales checks the workspace's current plan before the first invoice.",
      conditions: ["Upgrades from Free only.", "Annual billing only.", "Cannot be combined with another offer."],
    },
    steps: steps("YEAREND20"),
    guidance: [
      { title: "Ask about the roadmap", body: ["Request written information on end of sale, end of support and data export. Vague reassurance is not enough for a long-term dependency.", "Plan the exit before entry."] },
      { title: "Spend deliberately", body: ["Using remaining budget on something unneeded creates future renewal costs.", "Involve finance on how the purchase will be recorded and IT on whether it can be maintained."] },
    ],
    faq: [
      SAMPLE_FAQ,
      { q: "Is a clearance edition unsupported?", a: "Not always. Confirm the support dates for the specific item." },
      { q: "Are resold licence keys safe?", a: "Check with the publisher that transfer is permitted and the key genuine." },
    ],
    art: "vault",
    sample: true,
  },
  {
    slug: "new_year_offer",
    title: "New Year Offer",
    badge: "Holiday",
    window: fixed(12, 31, 1, 1, true),
    summary: "Start the year on Pro: a discount for teams switching from another help desk.",
    valueProp: "Switch your help desk to Frubia for the new year and pay less for your first six months on Pro.",
    terms: {
      discount: "15% off Pro for 6 months",
      short: "15%",
      plan: "pro",
      billing: "Monthly billing: the first 6 billing months",
      code: "NEWYEAR15",
      eligibility: "Teams moving to Frubia from another help desk, on their first paid Frubia plan.",
      verification: "Sales may ask for a recent invoice or export from the previous tool.",
      conditions: ["First paid plan only.", "One use per workspace.", "The standard Pro price applies from the seventh month."],
    },
    steps: steps("NEWYEAR15"),
    guidance: [
      { title: "Set review points", body: ["Decide what progress should look like after a month and after a quarter, and when you could still reduce or cancel.", "Tie these dates to the contract."] },
      { title: "Budget realistically", body: ["Allocate time as well as money. Someone must own configuration, data and adoption.", "Compare the commitment with other priorities competing for the same new-year budget."] },
    ],
    faq: [
      SAMPLE_FAQ,
      { q: "Is annual billing better at the start of a year?", a: "Only if you are confident of use for the whole term." },
      { q: "Can I add users later at the same rate?", a: "Ask for the condition in writing; do not assume it." },
    ],
    art: "ticket",
    sample: true,
  },
];
