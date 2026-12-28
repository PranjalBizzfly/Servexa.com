import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { PAGES } from "@/content/pages";
import { MODULES } from "@/lib/guide";
import { Faq, IconList, Rows, Sec, Timeline } from "./Flow";
import { RoutingArt, TeamArt } from "./art/Showcase";
import Icon from "./Icon";
import { FAQ } from "@/content/faq";


// Same rule as the FAQ: only claims the site already makes.
const STEPS = [
  { title: "Connect your products", text: "Register each product and connect it securely with its own project API key." },
  { title: "Requests arrive in one place", text: "Tickets and feature ideas from your products land in Frubia automatically." },
  { title: "The right person takes it", text: "Requests flow from Manager to Team Leader to Member, so each one has an owner." },
  { title: "Resolve and rate", text: "Work is tracked to resolution, and a chat is rated by the customer when it closes." },
];

const SAFEGUARDS = [
  { title: "Cover for absences", text: "When someone is away, their work moves using the mode your team picks." },
  { title: "Approval before development", text: "Feature suggestions are validated and approved by a manager before developers see them." },
  { title: "Role based access", text: "Everyone sees only what their role and applications allow." },
];


export type HomePart = "steps" | "safeguards" | "roles" | "capabilities" | "modules" | "faq";

/** The home page sections below the copied landing sections; only renders the parts asked for, in that order. */
export default function HomeSections({ only }: { only: HomePart[] }) {
  const parts: Record<HomePart, React.ReactNode> = {
    // A sequence: a timeline across the page.
    steps: (
      <Sec key="steps" kicker="How It Works" title="From first request to resolution" intro="Four steps take a request from your product to a closed, tracked result." center tint>
        {/* no pictures here: the How It Works page has the step art, and each picture is used once */}
        <Timeline steps={STEPS} />
      </Sec>
    ),
    // Three rules: an icon list.
    safeguards: (
      <Sec key="safeguards" kicker="Built-in Safeguards" title="Keep requests moving, under control" intro="Rules that stop work from stalling or skipping a check." split>
        <RoutingArt />
        <IconList cols={1} items={SAFEGUARDS.map((x, i) => ({ ...x, icon: ["users", "shield", "lock"][i] }))} />
      </Sec>
    ),
    // People: icon links, no boxes.
    roles: (
      <Sec key="roles" kicker="Teams And Roles" title="Built for every role in support" intro="Everyone sees only what their role and applications allow." center own="roles">
        <TeamArt />
        <IconList cols={4} items={PAGES.filter((p) => p.group === "roles").map((p) => ({ title: p.label, text: p.lead, href: `/${p.slug}`, icon: p.icon }))} />
      </Sec>
    ),
    // A long list of names: a compact link grid on a tint.
    capabilities: (
      <Sec key="capabilities" kicker="All Features" title="Explore every capability" intro="From the first request to the customer's rating, one clear, tracked workflow." tint center own="slide">
        <ul className="fl-chips">
          {PAGES.filter((p) => p.group === "features").map((p, i) => (
            <li key={p.slug} style={{ "--i": i } as React.CSSProperties}><Link href={`/${p.slug}`}><Icon name={p.icon} className="h-4 w-4" />{T(p.label)}</Link></li>
          ))}
        </ul>
      </Sec>
    ),
    // An index: numbered rows beside the heading.
    modules: (
      <Sec key="modules" kicker="Product Guide" title="Learn how each module works" intro="What each screen shows and what each control does, module by module." split flip>
        <Rows numbered items={[...MODULES].sort((a, b) => b.topics.length - a.topics.length).slice(0, 9).map((m) => ({ title: m.name, text: `${m.topics.length} topics. ${m.topics[0].text}`, href: `/product-guide/${m.slug}` }))} />
        <Link href="/product-guide" className="btn btn-primary mt-8">View All Modules <Icon name="arrow" className="h-4 w-4" /></Link>
      </Sec>
    ),
    faq: <Faq key="faq" items={FAQ} />,
  };
  return <div className="flow">{only.map((k) => parts[k])}</div>;
}
