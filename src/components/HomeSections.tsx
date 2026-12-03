import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { PAGES } from "@/content/pages";
import { MODULES } from "@/lib/guide";
import { JsonLd } from "./Seo";
import Icon from "./Icon";

// Every answer restates the reference site's own copy.
const FAQ = [
  { q: "What is Servexa?", a: "Servexa is a centralized support management platform that connects multiple software products with their support teams." },
  { q: "How do I connect a product?", a: "Register each product and connect it securely with its own project API key. Tickets and feature ideas from your products then land in Servexa automatically." },
  { q: "How are requests routed?", a: "Requests flow from Manager to Team Leader to Member, so the right person owns each one." },
  { q: "What happens when someone is away?", a: "Servexa moves their work using the mode your team picks, so a ticket never sits with someone who's away." },
  { q: "Do feature suggestions go straight to developers?", a: "No. They flow into Servexa for validation and approval. The developer queue stays locked until a manager approves." },
  { q: "Can customers chat with support?", a: "Yes. Customers chat from inside your product and reach an available agent. The chat is rated when it closes." },
];

// Same rule as the FAQ: only claims the site already makes.
const STEPS = [
  { title: "Connect your products", text: "Register each product and connect it securely with its own project API key." },
  { title: "Requests arrive in one place", text: "Tickets and feature ideas from your products land in Servexa automatically." },
  { title: "The right person takes it", text: "Requests flow from Manager to Team Leader to Member, so each one has an owner." },
  { title: "Resolve and rate", text: "Work is tracked to resolution, and a chat is rated by the customer when it closes." },
];

const SAFEGUARDS = [
  { title: "Cover for absences", text: "When someone is away, their work moves using the mode your team picks." },
  { title: "Approval before development", text: "Feature suggestions are validated and approved by a manager before developers see them." },
  { title: "Role based access", text: "Everyone sees only what their role and applications allow." },
];

function Head({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <>
      <div className="mb-4 text-center"><span className="eyebrow">{T(eyebrow)}</span></div>
      <h2>{T(title)}</h2>
      <p>{text}</p>
    </>
  );
}

export default function HomeSections() {
  return (
    <div className="bands">
      <section>
        <Head eyebrow="How it works" title="From first request to resolution" text="Four steps take a request from your product to a closed, tracked result." />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="card p-6">
              <span className="icon-chip font-extrabold">{i + 1}</span>
              <h3 className="mt-4 font-bold">{T(s.title)}</h3>
              <p className="mt-2 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <Head eyebrow="Built-in safeguards" title="Keep requests moving, under control" text="Rules that stop work from stalling or skipping a check." />
        <div className="grid gap-4 md:grid-cols-3">
          {SAFEGUARDS.map((s) => (
            <div key={s.title} className="card p-6">
              <h3 className="font-bold">{T(s.title)}</h3>
              <p className="mt-2 text-sm text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <Head eyebrow="Teams and roles" title="Built for every role in support" text="Everyone sees only what their role and applications allow." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PAGES.filter((p) => p.group === "roles").map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="card p-6">
              <span className="icon-chip"><Icon name={p.icon} /></span>
              <h3 className="mt-4 font-bold">{T(p.label)}</h3>
              <p className="mt-2 text-sm text-muted">{p.lead}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <Head eyebrow="All features" title="Explore every capability" text="From the first request to the customer's rating, one clear, tracked workflow." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PAGES.filter((p) => p.group === "features").map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="card flex items-center gap-3 p-4">
              <span className="icon-chip shrink-0"><Icon name={p.icon} /></span>
              <h3 className="text-sm font-bold">{T(p.label)}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <Head eyebrow="Product guide" title="Learn how each module works" text="What each screen shows and what each control does, module by module." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...MODULES].sort((a, b) => b.topics.length - a.topics.length).slice(0, 9).map((m) => (
            <Link key={m.slug} href={`/product-guide/${m.slug}`} className="card p-6">
              <h3 className="font-bold">{T(m.name)}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-muted">{m.topics[0].text}</p>
              <p className="mt-3 text-xs font-bold text-accent2">{m.topics.length} topics</p>
            </Link>
          ))}
        </div>
        <div className="text-center">
          <Link href="/product-guide" className="btn btn-primary">View All Modules <Icon name="arrow" className="h-4 w-4" /></Link>
        </div>
      </section>

      <section>
        <Head eyebrow="FAQ" title="Frequently Asked Questions" text="Short answers about how Servexa handles requests." />
        <div className="mx-auto max-w-3xl divide-y divide-line rounded-[20px] border border-line bg-white">
          {FAQ.map((f) => (
            <details key={f.q} name="home-faq" className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {f.q}<Icon name="chevron" className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </div>
  );
}
