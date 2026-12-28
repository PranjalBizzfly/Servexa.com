import { SITE } from "./pages";

/**
 * The one source for Frubia's plans: every pricing card on the site reads from here, so prices never differ
 * between pages. Only confirmed facts go in. Frubia has not published prices, limits or per-plan features yet:
 * a list left empty shows as "not published yet", and a null price shows as "Price To Be Confirmed".
 * Fill a field in when it is confirmed; every page picks it up.
 * Set `recommended: true` on one plan only once the product information supports it.
 */
export type Plan = {
  id: "free" | "pro" | "customised";
  name: string;
  /** Shown as the price. null = not published. */
  price: string | null;
  /** e.g. "per agent / month". */
  period?: string;
  /** Annual billing, once published (e.g. "$X" and "per agent / month, billed yearly"). The pricing page shows its
   *  Monthly / Annual toggle as soon as any plan has an annual price. */
  annualPrice?: string;
  annualPeriod?: string;
  summary?: string;
  features: string[]; // key features and benefits
  limits: string[]; // usage limits and restrictions
  tools: string[]; // included tools and functionality
  support: string[]; // additional features and support
  cta: { label: string; href: string };
  recommended?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "Free",
    features: [],
    limits: [],
    tools: [],
    support: [],
    cta: { label: "Get Started", href: SITE.app.signup },
  },
  {
    id: "pro",
    name: "Pro",
    price: null,
    features: [],
    limits: [],
    tools: [],
    support: [],
    cta: { label: "Get Started", href: SITE.app.signup },
  },
  {
    id: "customised",
    name: "Customised",
    price: "Priced On Request",
    summary: "Built around your team's requirements.",
    features: [],
    limits: [],
    tools: [],
    support: [],
    cta: { label: "Contact Sales", href: "/company/contact-sales" },
  },
];

/** Facts already published elsewhere on the site, shown under the cards. */
export const PLAN_NOTE = "Free 14-day trial. No card needed.";
