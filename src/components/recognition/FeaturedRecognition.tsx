import Link from "next/link";
import type { CSSProperties } from "react";
import { AwardBadge } from "./AwardBadge";
import { RecognitionSection } from "./RecognitionSection";
import { verifiedAwards } from "@/content/recognition";
import "@/app/about-frubia/awards/recognition.css";

const idx = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The "Featured Recognition" section of the Recognition page. Shown there and on the home page (right after the hero).
 * Verified awards show as badges; until one exists, three reserved slots say so. Nothing is claimed.
 * withLink adds a link to the full Recognition page (used outside that page).
 */
export default function FeaturedRecognition({ withLink = false }: { withLink?: boolean }) {
  const section = (
    <RecognitionSection id="featured" eyebrow="Featured" title="Featured Recognition" intro="Awards appear here only after they are issued and can be checked on the issuing platform.">
      {verifiedAwards.length > 0 ? (
        <div className="rc-grid rc-stagger">{verifiedAwards.map((a, i) => <div key={a.id} style={idx(i)}><AwardBadge item={a} /></div>)}</div>
      ) : (
        <div className="rc-empty rc-stagger">
          <div className="rc-slots" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rc-slot" style={idx(i)}>
                <span className="rc-slot-ring" />
                <span className="rc-slot-shimmer" />
              </div>
            ))}
          </div>
          <div className="rc-empty-copy" style={idx(3)}>
            <h3>Verified Awards Will Appear Here</h3>
            <p>These places are reserved for recognition Frubia earns. Each award will be shown with its year and a link to verify it.</p>
          </div>
        </div>
      )}
      {withLink && (
        <p className="mt-8 text-center">
          <Link className="rc-btn rc-btn-ghost" href="/about-frubia/awards">See Awards &amp; Recognition</Link>
        </p>
      )}
    </RecognitionSection>
  );
  return withLink ? <div className="rc-page">{section}</div> : section;
}
