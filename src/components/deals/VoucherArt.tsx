import type { DealArt } from "@/content/deals";

// One illustration per deal (gift, box, vault, ticket), drawn as three layers. .dl-l1 sits deepest and .dl-l3 on
// top; deals.css moves each layer by a different amount with the pointer (--px/--py), which gives the depth.
// Colours come from the theme (--dl-a, --dl-a2, --dl-b, --dl-paper), so light and dark mode both work.

export default function VoucherArt({ art, className = "" }: { art: DealArt; className?: string }) {
  return (
    <svg viewBox="0 0 120 100" className={`dl-art dl-art-${art} ${className}`} aria-hidden="true" focusable="false">
      {art === "gift" && (
        <>
          <g className="dl-l1"><rect x="20" y="46" width="80" height="44" rx="7" fill="var(--dl-a)" /></g>
          <g className="dl-l2">
            <rect x="13" y="33" width="94" height="17" rx="6" fill="var(--dl-a2)" />
            <rect x="54" y="33" width="12" height="57" fill="var(--dl-b)" />
          </g>
          <g className="dl-l3">
            <path d="M60 33c-6-13-21-17-26-10-4 6 3 11 13 11h13Zm0 0c6-13 21-17 26-10 4 6-3 11-13 11H60Z" fill="var(--dl-b)" />
            <rect x="55" y="27" width="10" height="9" rx="3" fill="var(--dl-paper)" />
          </g>
        </>
      )}
      {art === "box" && (
        <>
          <g className="dl-l1"><path d="M22 44 60 30l38 14-38 14Z" fill="var(--dl-a2)" /></g>
          <g className="dl-l2">
            <path d="M22 44v34l38 14V58Z" fill="var(--dl-a)" />
            <path d="M98 44v34L60 92V58Z" fill="var(--dl-a2)" />
          </g>
          <g className="dl-l3">
            <path d="M60 58 22 44l-8 14 38 14Z" fill="var(--dl-paper)" />
            <path d="M60 58l38-14 8 14-38 14Z" fill="var(--dl-b)" />
            <rect x="72" y="14" width="22" height="13" rx="3" fill="var(--dl-paper)" transform="rotate(12 83 20)" />
          </g>
        </>
      )}
      {art === "vault" && (
        <>
          <g className="dl-l1"><rect x="16" y="12" width="88" height="80" rx="10" fill="var(--dl-a2)" /></g>
          <g className="dl-l2">
            <rect x="26" y="22" width="68" height="60" rx="7" fill="var(--dl-a)" />
            {[30, 50, 70].map((y) => <rect key={y} x="18" y={y - 3} width="10" height="6" rx="2" fill="var(--dl-paper)" />)}
          </g>
          <g className="dl-l3">
            <rect x="42" y="49" width="36" height="6" rx="3" fill="var(--dl-b)" />
            <rect x="57" y="34" width="6" height="36" rx="3" fill="var(--dl-b)" />
            <rect x="74" y="28" width="12" height="6" rx="2" fill="var(--dl-paper)" />
          </g>
        </>
      )}
      {art === "ticket" && (
        <>
          <g className="dl-l1"><path d="M14 24h92v18a8 8 0 0 0 0 16v18H14V58a8 8 0 0 0 0-16Z" fill="var(--dl-a2)" transform="rotate(-6 60 50)" /></g>
          <g className="dl-l2">
            <path d="M14 24h92v18a8 8 0 0 0 0 16v18H14V58a8 8 0 0 0 0-16Z" fill="var(--dl-a)" />
            <path d="M80 28v44" stroke="var(--dl-paper)" strokeWidth="2" strokeDasharray="4 4" />
          </g>
          <g className="dl-l3">
            <rect x="24" y="38" width="44" height="7" rx="3.5" fill="var(--dl-paper)" />
            <rect x="24" y="52" width="30" height="6" rx="3" fill="var(--dl-b)" />
            <path d="m93 41 2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.8 2.7 1-5.3-4-3.7 5.5-.6Z" fill="var(--dl-b)" />
          </g>
        </>
      )}
    </svg>
  );
}
