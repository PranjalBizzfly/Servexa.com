/** Everything the Awards and Recognition page shows. Two lists: verified awards (empty until one is earned) and review platforms. */

/** The type of business, as used in the category rows. */
export const CATEGORY = "Support management software";

export type Recognition = {
  id: string;
  status: "verified" | "potential";
  /** Text monogram shown on the medallion. No logos without a licensed file. */
  mark: string;
  platform: string;
  title: string;
  category: string;
  description: string;
  year?: number;
  /** Headline figure exactly as the issuer states it, e.g. "4.8 / 5" or "Top 10". Shown large on the home page card. */
  score?: string;
  /** Link that proves a verified award. Required for every verified entry. */
  proof?: string;
};

/**
 * Add an award only after it has been issued, with its exact title, issuer, year and a proof link, e.g.
 * { id: "g2-2027", status: "verified", mark: "G2", platform: "G2", title: "<exact title>", category: CATEGORY, description: "<what it is for>", year: 2027, proof: "https://..." }
 */
export const verifiedAwards: Recognition[] = [];

const REVIEWS = "Software Reviews";
const SERVICES = "B2B Service Reviews";

/** Review platforms where Frubia may be reviewed in future. No rating is shown and nothing links out. */
export const recognitionPlatforms: Recognition[] = [
  { id: "g2", mark: "G2", platform: "G2", title: REVIEWS, description: "A peer review marketplace where verified users rate B2B software." },
  { id: "capterra", mark: "Ca", platform: "Capterra", title: REVIEWS, description: "A software directory with user reviews to help businesses compare tools." },
  { id: "getapp", mark: "GA", platform: "GetApp", title: REVIEWS, description: "A business app discovery site with user reviews and comparisons." },
  { id: "software-advice", mark: "SA", platform: "Software Advice", title: REVIEWS, description: "A software review and advisory platform for business buyers." },
  { id: "clutch", mark: "Cl", platform: "Clutch", title: SERVICES, description: "A B2B ratings and reviews platform based on verified client interviews." },
  { id: "goodfirms", mark: "GF", platform: "GoodFirms", title: SERVICES, description: "A research and review platform for service providers and software." },
  { id: "designrush", mark: "DR", platform: "DesignRush", title: "Agency Directory", description: "A B2B marketplace that lists and ranks agencies by service." },
].map((p) => ({ ...p, status: "potential" as const, category: CATEGORY }));

const C = CATEGORY.toLowerCase();

/** Recognition being worked towards. None has been awarded. */
export const recognitionThemes = [
  { title: "Industry Awards", description: `Independent industry programmes that recognise ${C}.`, platforms: ["G2", "Clutch"] },
  { title: "Best Service Provider", description: "Recognition earned through verified client feedback on delivery and support.", platforms: ["Clutch", "GoodFirms"] },
  { title: "Best Support Management Software Company", description: `Category listings for ${C} providers.`, platforms: ["DesignRush", "Clutch"] },
  { title: "B2B Service Excellence", description: "Signals of consistent quality for business customers.", platforms: ["Clutch", "GoodFirms"] },
  { title: "Customer Choice Awards", description: "Recognition driven by what real users say in public reviews.", platforms: ["Capterra", "GetApp", "Software Advice"] },
  { title: "Industry Rankings", description: "Category rankings that compare providers on public review data.", platforms: ["G2", "DesignRush"] },
  { title: "Software & Platform Review Recognition", description: "Badges awarded by software review platforms to well reviewed products.", platforms: ["G2", "Capterra", "GetApp"] },
];
