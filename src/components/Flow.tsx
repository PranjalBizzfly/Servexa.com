import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import type { ReactNode } from "react";
import type { EFaq, ESection } from "@/lib/enriched";
import { JsonLd } from "./Seo";
import Icon from "./Icon";
import { sectionArt } from "./art/Art";

/*
 * Open page layouts. Sections sit on the page instead of inside bordered boxes, and each kind of content gets its
 * own shape: running text becomes a split (heading beside the text), short item lists become icon lists, long ones
 * become divided rows, steps become a timeline, questions become a plain accordion. Boxes are kept for things
 * that really are objects (forms, plans).
 */

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

type SecProps = {
  title: string;
  id?: string;
  intro?: string;
  /** Heading beside the content (from lg), instead of above it. */
  split?: boolean;
  /** With split: heading on the right. */
  flip?: boolean;
  /** Soft tinted background panel. */
  tint?: boolean;
  /** Centre the heading block (not with split). */
  center?: boolean;
  kicker?: string;
  /** The section plays its own entrance (see OwnMotion and showcase.css) instead of the site-wide reveal. */
  own?: string;
  className?: string;
  children?: ReactNode;
};

export function Sec({ title, id = `s-${slug(title)}`, intro, split, flip, tint, center, kicker, own, className = "", children }: SecProps) {
  const head = (
    <header className={`fl-head ${center ? "fl-center" : ""}`}>
      {kicker && <span className="fl-kicker">{kicker}</span>}
      <h2 id={id}>{T(title)}</h2>
      {intro && <p className="fl-intro">{intro}</p>}
    </header>
  );
  return (
    <section aria-labelledby={id} data-own={own} className={`fl ${own ? "" : "reveal-scroll"} ${tint ? "fl-tint" : ""} ${className}`}>
      {split ? (
        <div className={`fl-split ${flip ? "fl-flip" : ""}`}>
          {head}
          <div className="min-w-0">{children}</div>
        </div>
      ) : (
        <>
          {head}
          {children}
        </>
      )}
    </section>
  );
}

export function Prose({ paras, lead }: { paras: string[]; lead?: boolean }) {
  return (
    <div className="fl-prose">
      {paras.map((p, i) => <p key={i} className={lead && i === 0 ? "fl-lead" : undefined}>{p}</p>)}
    </div>
  );
}

type Item = { title: string; text?: string; href?: string; icon?: string; art?: ReactNode };

/** Icon-led list without boxes: for a handful of capabilities or points. */
export function IconList({ items, icon = "check", cols = 3 }: { items: Item[]; icon?: string; cols?: 1 | 2 | 3 | 4 }) {
  return (
    <ul className={`fl-icons fl-cols-${cols}`}>
      {items.map((it) => {
        const body = (
          <>
            {it.art ? <span className="fl-ic has-art">{it.art}</span> : <span className="fl-ic"><Icon name={it.icon ?? icon} className="h-5 w-5" /></span>}
            <span className="min-w-0">
              <span className="fl-item-title">{T(it.title)}{it.href && <Icon name="arrow" className="fl-arrow h-4 w-4" />}</span>
              {it.text && <span className="fl-item-text">{it.text}</span>}
            </span>
          </>
        );
        return <li key={it.title}>{it.href ? <Link href={it.href} className="fl-icon-row is-link">{body}</Link> : <div className="fl-icon-row">{body}</div>}</li>;
      })}
    </ul>
  );
}

/** Divided rows: title beside its description. For longer lists and indexes. */
export function Rows({ items, numbered }: { items: Item[]; numbered?: boolean }) {
  return (
    <ol className={`fl-rows ${numbered ? "is-numbered" : ""}`}>
      {items.map((it, i) => {
        const inner = (
          <>
            {numbered && <span className="fl-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
            <span className="fl-row-title">{T(it.title)}</span>
            {it.text && <span className="fl-row-text">{it.text}</span>}
            {it.href && <Icon name="arrow" className="fl-arrow h-4 w-4" />}
          </>
        );
        return <li key={it.title + i}>{it.href ? <Link href={it.href} className="fl-row is-link">{inner}</Link> : <div className="fl-row">{inner}</div>}</li>;
      })}
    </ol>
  );
}

/** Numbered steps joined by a line: across the page for up to four steps, down it for more. */
export function Timeline({ steps, arts }: { steps: { title: string; text: string; href?: string; cta?: string }[]; arts?: ReactNode[] }) {
  return (
    <ol className={`fl-steps ${steps.length <= 4 ? "is-across" : "is-down"}${arts?.length ? " has-art" : ""}`} style={{ "--n": steps.length } as React.CSSProperties}>
      {steps.map((s, i) => (
        <li key={s.title}>
          {arts?.[i]}
          <span className="fl-step-dot" aria-hidden="true">{i + 1}</span>
          <h3>{T(s.title)}</h3>
          <p>{s.text}</p>
          {s.href && <Link href={s.href} className="fl-step-link">{s.cta ?? "Read in the guide"} <Icon name="arrow" className="h-4 w-4" /></Link>}
        </li>
      ))}
    </ol>
  );
}

/** Plain accordion beside its heading. */
export function Faq({ items, title = "Frequently Asked Questions" }: { items?: EFaq[]; title?: string }) {
  if (!items?.length) return null;
  return (
    <Sec title={title} id="page-faq" split kicker="FAQ" intro="Short answers to common questions.">
      <div className="fl-faq">
        {items.map((f) => (
          <details key={f.q} name="faq" className="group">
            <summary>
              <span>{f.q}</span>
              <Icon name="chevron" className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </Sec>
  );
}

/** A highlighted statement across the full width. */
export function Callout({ title, text, icon = "info", id }: { title: string; text: string; icon?: string; id?: string }) {
  return (
    <section aria-labelledby={id ?? `c-${slug(title)}`} className="fl fl-callout reveal-scroll">
      <span className="fl-callout-ic"><Icon name={icon} className="h-6 w-6" /></span>
      <div>
        <h2 id={id ?? `c-${slug(title)}`}>{T(title)}</h2>
        <p>{text}</p>
      </div>
    </section>
  );
}

/**
 * Renders content sections by their shape, so a page made of text, lists and steps reads as a sequence of
 * different layouts. `start` continues the left/right alternation from sections rendered before these.
 */
export function ContentSections({ sections, start = 0, icon }: { sections?: (ESection & { steps?: { title: string; text: string }[] })[]; start?: number; icon?: string }) {
  if (!sections?.length) return null;
  let textCount = start;
  return (
    <>
      {sections.map((s, i) => {
        const key = s.h2 + i;
        const id = `x-${i}-${slug(s.h2)}`;
        if (s.steps?.length) {
          const art = sectionArt(s.h2);
          return (
            <Sec key={key} id={id} title={s.h2} intro={s.intro} center tint own={art.steps ? "draw" : undefined}>
              {art.top}
              <Timeline steps={s.steps} arts={art.steps} />
            </Sec>
          );
        }
        if (s.cards?.length) {
          const many = s.cards.length > 6;
          return (
            <Sec key={key} id={id} title={s.h2} intro={s.intro} tint={!many && i % 2 === 0} split={many}>
              {s.body && <Prose paras={s.body} />}
              {many ? <Rows items={s.cards} /> : <IconList items={s.cards} icon={icon} cols={s.cards.length === 4 ? 4 : s.cards.length <= 2 ? 2 : 3} />}
            </Sec>
          );
        }
        const paras = [...(s.intro ? [s.intro] : []), ...(s.body ?? [])];
        // A single short paragraph reads best as a centred statement, not as a half-empty split.
        if (paras.length === 1 && paras[0].length <= 220) {
          return (
            <Sec key={key} id={id} title={s.h2} center tint className="fl-statement-sec">
              <p className="fl-statement">{paras[0]}</p>
            </Sec>
          );
        }
        const flip = textCount++ % 2 === 1;
        return (
          <Sec key={key} id={id} title={s.h2} split flip={flip}>
            <Prose paras={paras} lead />
          </Sec>
        );
      })}
    </>
  );
}

/** Links onward, as a row of text links instead of boxes. */
export function Onward({ title = "Keep Exploring", links }: { title?: string; links: { href: string; label: string; blurb?: string }[] }) {
  if (!links.length) return null;
  return (
    <Sec title={title} className="fl-onward">
      <ul className="fl-onward-list">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>
              <span className="fl-item-title">{T(l.label)}<Icon name="arrow" className="fl-arrow h-4 w-4" /></span>
              {l.blurb && <span className="fl-item-text line-clamp-2">{l.blurb}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Sec>
  );
}
