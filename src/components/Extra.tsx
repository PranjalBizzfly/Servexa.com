import { toTitleCase as T } from "@/lib/title";
import type { EEntry } from "@/lib/enriched";
import { JsonLd } from "./Seo";
import Icon from "./Icon";

export default function Extra({ entry }: { entry?: EEntry }) {
  if (!entry) return null;
  return (
    <>
      {entry.sections?.map((s, i) => (
        <section key={s.h2 + i} className="reveal-scroll" aria-labelledby={`x-${i}-${s.h2.length}`}>
          <h2 id={`x-${i}-${s.h2.length}`}>{T(s.h2)}</h2>
          {s.intro && <p>{s.intro}</p>}
          {s.body?.map((b, j) => <p key={j} className="mt-4 text-lg leading-relaxed">{b}</p>)}
          {s.cards && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {s.cards.map((c) => (
                <div key={c.title} className="card p-6">
                  <h3 className="font-semibold text-navy">{T(c.title)}</h3>
                  <p className="mt-2 text-sm text-muted">{c.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
      {entry.faq && entry.faq.length > 0 && (
        <section aria-labelledby="page-faq" className="mx-auto w-full max-w-3xl [&>h2]:text-center">
          <h2 id="page-faq">Frequently Asked Questions</h2>
          <div className="divide-y divide-line rounded-[20px] border border-line bg-white">
            {entry.faq.map((f) => (
              <details key={f.q} name="faq" className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}<Icon name="chevron" className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
          <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entry.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
        </section>
      )}
    </>
  );
}
