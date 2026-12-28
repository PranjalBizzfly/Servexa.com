import { SITE } from "@/content/pages";
import LiveChatDemo from "./signature/LiveChatDemo";
import SplitWords from "./SplitWords";

/*
 * Home page hero: copy on the left, the auto-playing 4-step live chat demo on the right (LiveChatDemo).
 */

const I = {
  check: "M20 6 9 17l-5-5",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
  users: "M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  play: "M8 5v14l11-7z",
  arrow: "M5 12h14M13 6l6 6-6 6",
};
const Svg = ({ d, className = "h-4 w-4", fill = false }: { d: string; className?: string; fill?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function HomeHero() {
  return (
    <section className="hh" aria-labelledby="hh-title">
      <div className="hh-glow" aria-hidden="true" />
      <div className="hh-grid">
        <div className="hh-copy">
          <span className="hh-badge"><Svg d={I.check} className="h-3.5 w-3.5" />Centralized Support Management Platform</span>
          <h1 id="hh-title"><SplitWords text="One Platform. Every Project." start={2} /> <span className="hh-accent"><SplitWords text="Happier Teams." start={6} /></span></h1>
          <p>Frubia connects your projects with their support teams, helping teams receive, route, track and resolve requests from one centralized platform.</p>
          <div className="hh-ctas">
            <a href={SITE.app.signup} className="btn btn-primary">Start Free <Svg d={I.arrow} /></a>
            {/* Opens the Book Demo popup (BookDemo listens for links to the booking page). */}
            <a href={SITE.app.bookCall} className="btn btn-ghost"><span className="hh-play"><Svg d={I.play} className="h-3 w-3" fill /></span>Watch Demo</a>
          </div>
          <ul className="hh-trust">
            <li><Svg d={I.lock} />Secure Integration</li>
            <li><Svg d={I.users} />Role-Based Access</li>
            <li><Svg d={I.clock} />Real-Time Tracking</li>
          </ul>
        </div>

        <div className="hh-visual">
          <LiveChatDemo />
        </div>
      </div>
    </section>
  );
}
