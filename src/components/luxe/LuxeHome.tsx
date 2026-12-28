import LuxeAmbient from "./LuxeAmbient";
import LuxeHero from "./LuxeHero";
import LuxeMetrics from "./LuxeMetrics";
import LuxeBento from "./LuxeBento";
import "./luxe.css";

/*
 * The home page's opening block: hero with the live simulation and isometric canvas, the metrics rings and the three
 * feature cards, all over one drifting ambient background. data-own keeps the site-wide reveal (Motion3D) off it;
 * these sections bring their own motion.
 */
export default function LuxeHome() {
  return (
    <div className="lx" data-own="luxe">
      <LuxeAmbient />
      <LuxeHero />
      <LuxeMetrics />
      <LuxeBento />
    </div>
  );
}
