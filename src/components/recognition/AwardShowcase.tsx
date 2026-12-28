import Link from "next/link";
import { verifiedAwards, type Recognition } from "@/content/recognition";
import "./award-showcase.css";

/**
 * Home page awards band: copy and button on the left, one large award card and two smaller ones on the right.
 * Cards are filled from verifiedAwards (src/content/recognition.ts). Until an award is issued, each card is a
 * clearly marked reserved slot: no score, issuer or year is shown that Frubia has not earned.
 */
const AWARDS_PAGE = "/about-frubia/awards";

function Medal({ big = false }: { big?: boolean }) {
  return (
    <span className={`as-medal ${big ? "as-medal-lg" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path d="M14 30c-4-3-6-8-5-13M34 30c4-3 6-8 5-13M11 22l-3-2M37 22l3-2M12 27l-3 0M36 27l3 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="22" r="9" fill="currentColor" opacity=".18" stroke="currentColor" strokeWidth="2" />
        <path d="m24 17 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="currentColor" />
        <path d="m19 30-2 9 7-3 7 3-2-9" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

type Card = { ribbon: string; chip: string; stat: string; title: string; issuer: string; text?: string; href: string; external: boolean; cta: string };

const fromAward = (a: Recognition): Card => ({
  ribbon: a.year ? `Verified · ${a.year}` : "Verified",
  chip: [a.platform, a.year].filter(Boolean).join(" · "),
  stat: a.score ?? a.mark,
  title: a.title,
  issuer: a.platform,
  text: a.description,
  href: a.proof ?? AWARDS_PAGE,
  external: Boolean(a.proof),
  cta: "Verify",
});

const reserved = (n: number): Card => ({
  ribbon: "Reserved",
  chip: `Award slot ${String(n).padStart(2, "0")}`,
  stat: "Reserved",
  title: "Award slot reserved",
  issuer: "Issuer and year shown once issued",
  text: "Each award shown here links to the issuing platform, so you can check it yourself.",
  href: AWARDS_PAGE,
  external: false,
  cta: n === 1 ? "How awards are verified" : "Details",
});

/**
 * Local preview only (npm run dev, no verified awards yet): the reference design's sample cards, word for word, so the
 * layout can be judged 1:1. A production build never shows them: there it is the reserved slots until real awards exist.
 */
const PREVIEW = process.env.NODE_ENV === "development";
const SAMPLE: Card[] = [
  { ribbon: "Winner · 2026", chip: "Winner · 2026", stat: "4.8 / 5", title: "Top Rated Support Platform", issuer: "Placeholder Issuer A", text: "Sample award. Replace with your real award when you win it.", href: AWARDS_PAGE, external: false, cta: "Import Award" },
  { ribbon: "Winner", chip: "Leader · 2026", stat: "Top 10", title: "Best Support Automation Tool", issuer: "Placeholder Issuer B", href: AWARDS_PAGE, external: false, cta: "Verify" },
  { ribbon: "Winner", chip: "Top Rated · 2026", stat: "98% CSAT", title: "Customer Choice Award", issuer: "Placeholder Issuer C", href: AWARDS_PAGE, external: false, cta: "Verify" },
];

function CardLink({ card, className, children }: { card: Card; className: string; children: React.ReactNode }) {
  return card.external ? (
    <a href={card.href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  ) : (
    <Link href={card.href} className={className}>{children}</Link>
  );
}

export default function AwardShowcase() {
  const sample = PREVIEW && verifiedAwards.length === 0;
  const cards = sample ? SAMPLE : [0, 1, 2].map((i) => (verifiedAwards[i] ? fromAward(verifiedAwards[i]) : reserved(i + 1)));
  const [main, ...side] = cards;
  const count = sample ? 3 : verifiedAwards.length;
  const years = sample ? ["2026"] : [...new Set(verifiedAwards.map((a) => a.year).filter(Boolean))];

  return (
    <section className="as-band" aria-labelledby="as-title">
      <div className="as-wrap">
        <div className="as-copy">
          <p className="as-eyebrow">Awards &amp; Recognition</p>
          <h2 id="as-title">
            {count ? "Recognised for" : "Working towards"} <span className="as-hl">excellence</span>
          </h2>
          <p className="as-lead">{sample ? "Independent honours for how teams receive, route and resolve support requests with Frubia. Every award opens to its issuer, year and verification ID." : "Independent honours for how teams receive, route and resolve support requests with Frubia. Every award shown here opens to its issuer, year and verification link."}</p>
          <p className="as-meta">
            <Medal />
            {count ? `${count} ${count === 1 ? "Industry Honour" : "Industry Honours"}${years.length ? ` · ${years.join(", ")}` : ""}` : "Awards listed once verified"}
          </p>
          <Link href={AWARDS_PAGE} className="as-btn">Explore All Recognition <span aria-hidden="true">→</span></Link>
        </div>

        <div className="as-cards">
          <article className="as-card as-card-main">
            <span className="as-ribbon">{main.ribbon}</span>
            <Medal big />
            <p className="as-chip">{main.chip}</p>
            <p className={`as-stat ${count ? "" : "as-stat-word"}`}>{main.stat}</p>
            <h3>{main.title}</h3>
            <p className="as-issuer">{main.issuer}</p>
            {main.text && <p className="as-text">{main.text}</p>}
            <CardLink card={main} className="as-pill">{main.cta} <span aria-hidden="true">→</span></CardLink>
          </article>
          <div className="as-side">
            {side.map((c, i) => (
              <article key={i} className="as-card as-card-sm">
                <span className="as-ribbon">{c.ribbon}</span>
                <p className={`as-stat ${count > i + 1 ? "" : "as-stat-word"}`}>{c.stat}</p>
                <p className="as-chip">{c.chip}</p>
                <h3>{c.title}</h3>
                <div className="as-foot">
                  <p className="as-issuer">{c.issuer}</p>
                  <CardLink card={c} className="as-link">{c.cta}</CardLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
