import Link from "next/link";
import { toTitleCase as T } from "@/lib/title";
import Icon from "../Icon";
import type { Page } from "@/content/pages";
import "./signature.css";

/*
 * Features hub, "interactive capabilities": every feature is a card with a cursor-tracking spotlight border and a
 * gentle 3D tilt (pointer values from Motion3D, via the .fx-card hook), and each card has its own small animation
 * that acts out what the feature does. The animations play while a card is hovered; on touch screens they loop gently.
 */
const bars = (n: number) => Array.from({ length: n }, (_, i) => <i key={i} style={{ "--k": i } as React.CSSProperties} />);

function Mini({ k }: { k: string }) {
  switch (k) {
    case "ticket-workflow": return <span className="fm fm-steps">{bars(4)}</span>;
    case "sla-management": return <span className="fm fm-sla"><i /></span>;
    case "smart-assignment": return <span className="fm fm-assign"><b /><i /><i /><i /></span>;
    case "live-chat": return <span className="fm fm-chat"><b /><span>{bars(3)}</span></span>;
    case "feature-suggestions": return <span className="fm fm-idea">{bars(3)}</span>;
    case "role-based-access": return <span className="fm fm-lock"><b /><i /></span>;
    case "reports-analytics": return <span className="fm fm-bars">{bars(5)}</span>;
    case "customer-ratings": return <span className="fm fm-stars">{bars(5)}</span>;
    case "engineering-handoff": return <span className="fm fm-handoff"><i /><b /><i /></span>;
    case "canned-replies": return <span className="fm fm-lines">{bars(3)}</span>;
    case "audit-trail": return <span className="fm fm-log"><span>{bars(6)}</span></span>;
    case "project-connections": return <span className="fm fm-link"><i /><b /><i /></span>;
    case "email-notifications": return <span className="fm fm-mail"><i /><b /></span>;
    case "account-security": return <span className="fm fm-shield"><i /></span>;
    default: return <span className="fm fm-steps">{bars(3)}</span>;
  }
}

export default function FeatureCards({ items }: { items: Page[] }) {
  return (
    <ul className="fx-grid" data-own>
      {items.map((p) => {
        const k = p.key.split("/").pop()!;
        return (
          <li key={p.slug}>
            <Link href={`/${p.slug}`} className="fx-card">
              <span className="fx-top">
                <span className="fx-ic"><Icon name={p.icon} className="h-5 w-5" /></span>
                <Mini k={k} />
              </span>
              <b className="fx-title">{T(p.label)}<Icon name="arrow" className="fx-arrow h-4 w-4" /></b>
              <span className="fx-text">{p.lead}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
