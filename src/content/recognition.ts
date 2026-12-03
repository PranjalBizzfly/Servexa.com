export type Award = { title: string; issuer: string; year: number; proof: string };

/** Add an award only with its exact title, issuer, year and a proof link. */
export const verifiedAwards: Award[] = [];

const CATEGORY = "support management software";
const REVIEWS = "Software Reviews";
const SERVICES = "B2B Service Reviews";

/** Review sites. No rating is shown and nothing links out. */
export const platforms = [
  { name: "G2", mark: "G2", badge: REVIEWS, text: "A peer review marketplace where verified users rate B2B software." },
  { name: "Capterra", mark: "Ca", badge: REVIEWS, text: "A software directory with user reviews to help businesses compare tools." },
  { name: "GetApp", mark: "GA", badge: REVIEWS, text: "A business app discovery site with user reviews and comparisons." },
  { name: "Software Advice", mark: "SA", badge: REVIEWS, text: "A software review and advisory platform for business buyers." },
  { name: "Clutch", mark: "Cl", badge: SERVICES, text: "A B2B ratings and reviews platform based on verified client interviews." },
  { name: "GoodFirms", mark: "GF", badge: SERVICES, text: "A research and review platform for service providers and software." },
  { name: "DesignRush", mark: "DR", badge: "Agency Directory", text: "A B2B marketplace that lists and ranks agencies by service." },
];

/** Recognition being worked towards. None has been awarded. */
export const goals = [
  { icon: "layers", title: "Industry Awards", text: `Independent industry programmes that recognise ${CATEGORY}.`, on: "G2, Clutch" },
  { icon: "users", title: "Best Service Provider", text: "Recognition earned through verified client feedback on delivery and support.", on: "Clutch, GoodFirms" },
  { icon: "info", title: "Best Support Management Software Company", text: `Category listings for ${CATEGORY} providers.`, on: "DesignRush, Clutch" },
  { icon: "users", title: "B2B Service Excellence", text: "Signals of consistent quality for business customers.", on: "Clutch, GoodFirms" },
  { icon: "users", title: "Customer Choice Awards", text: "Recognition driven by what real users say in public reviews.", on: "Capterra, GetApp, Software Advice" },
  { icon: "layers", title: "Industry Rankings", text: "Category rankings that compare providers on public review data.", on: "G2, DesignRush" },
  { icon: "info", title: "Software & Platform Review Recognition", text: "Badges awarded by software review platforms to well reviewed products.", on: "G2, Capterra, GetApp" },
];
