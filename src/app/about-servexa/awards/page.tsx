import Icon from "@/components/Icon";
import { Breadcrumbs, pageMeta } from "@/components/Seo";
import { Band, Section } from "@/components/launch/Parts";
import PointerGlow from "@/components/launch/PointerGlow";
import Typed from "@/components/launch/Typed";
import { goals, platforms, verifiedAwards } from "@/content/recognition";
import "../../launch.css";

export const metadata = pageMeta("/about-servexa/awards", "Recognition | Servexa", "Awards and recognition for Servexa. Verified awards are published here once received, along with the review platforms where Servexa may be reviewed.");

export default function Recognition() {
  return (
    <>
      <PointerGlow />
      <div className="launch-hero spotlight">
        <div className="wrap grid items-center gap-10 py-16 md:grid-cols-[1fr_auto]">
          <div>
            <Breadcrumbs items={[{ name: "About Servexa", href: "/company/about-servexa" }, { name: "Recognition", href: "/about-servexa/awards" }]} />
            <span className="eyebrow mt-6">Awards &amp; Recognition</span>
            <h1 className="mt-5 text-4xl font-extrabold md:text-6xl"><Typed text="Recognised For" accent="Excellence" /></h1>
            <p className="mt-5 max-w-xl text-lg text-muted">Servexa is building its track record. We never claim awards we have not earned: every verified award or rating will be published on this page.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#featured" className="btn btn-primary">View Verified Awards</a>
              <a href="#platforms" className="btn btn-ghost">Explore Review Platforms</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2"><li className="chip">Verified Sources Only</li><li className="chip">No Invented Ratings</li></ul>
          </div>
          <div className="medal floaty mx-auto" aria-hidden="true"><span>★</span></div>
        </div>
      </div>

      <Section id="featured" label="Featured" title="Featured Recognition" text="Awards appear here only after they are issued and can be checked on the issuing platform.">
        <div className="grid gap-4 md:grid-cols-3">
          {verifiedAwards.length > 0
            ? verifiedAwards.map((a) => (
                <a key={a.proof} href={a.proof} target="_blank" rel="noopener noreferrer" className="card p-8">
                  <h3 className="font-bold">{a.title}</h3>
                  <p className="mt-2 text-sm text-muted">{a.issuer} · {a.year} · View proof</p>
                </a>
              ))
            : [1, 2, 3].map((n) => <div key={n} aria-hidden="true" className="shimmer h-32 rounded-2xl border border-dashed border-line" />)}
        </div>
        {verifiedAwards.length === 0 && (
          <div className="mt-8 text-center">
            <h3 className="text-xl font-bold">Verified Awards Will Appear Here</h3>
            <p className="mx-auto mt-2 max-w-xl text-muted">These places are reserved for recognition Servexa earns. Each award will be shown with its year and a link to verify it.</p>
          </div>
        )}
      </Section>

      <Section label="Working Towards" title="Recognition Categories" text="The kinds of recognition Servexa is working towards. None of these have been awarded.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => (
            <div key={g.title} className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="icon-chip"><Icon name={g.icon} /></span>
                <span className="text-xs font-bold uppercase text-accent2">Not Yet Awarded</span>
              </div>
              <h3 className="mt-4 font-bold">{g.title}</h3>
              <p className="mt-2 text-sm text-muted">{g.text}</p>
              <p className="mt-4 text-xs font-semibold">Relevant Platforms: {g.on}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="platforms" label="Customer Ratings" title="Customer Ratings & Review Platforms" text="Public platforms where customers may review Servexa in future. No ratings are shown because none have been verified.">
        <ul className="mx-auto max-w-3xl space-y-3">
          {platforms.map((p) => (
            <li key={p.name} className="card flex flex-wrap items-center gap-4 p-4">
              <span className="icon-chip font-extrabold" aria-hidden="true">{p.mark}</span>
              <span className="min-w-0 flex-1"><span className="block font-bold">{p.name}</span><span className="block text-sm text-muted">Support management software</span></span>
              <span className="text-sm font-semibold text-muted">No Rating Yet</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Gallery" title="Award Gallery" text="Badge cards for each platform. Potential platforms are not awards and carry no rating.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {verifiedAwards.map((a) => (
            <a key={a.proof} href={a.proof} target="_blank" rel="noopener noreferrer" className="card p-5 text-center">
              <h3 className="font-bold">{a.title}</h3>
              <p className="mt-2 text-sm text-muted">{a.issuer} · {a.year}</p>
            </a>
          ))}
          {platforms.map((p) => (
            <div key={p.name} className="card p-5 text-center">
              <span className="medal medal-small" aria-hidden="true"><span>{p.mark}</span></span>
              <h3 className="mt-3 font-bold">{p.badge}</h3>
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="mt-2 text-sm text-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Band title="Using Servexa?" text="Honest feedback helps us improve. Tell us how Servexa works for your team." primary={["Share Your Feedback", "/company/contact-sales"]} />
    </>
  );
}
