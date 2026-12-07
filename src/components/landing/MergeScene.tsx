// FEATURE: public-board | OWNER: Deghne | STATUS: built
import type { CSSProperties } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { T } from "@/lib/i18n/server";

// Where the repeat reports start from, in percent of the ring, before they join the first one.
const REPEATS = [
  [-34, -22],
  [30, -30],
  [36, 20],
  [-26, 32],
] as const;

export function MergeScene({ t }: { t: T }) {
  return (
    <section className="lp-scene lp-merge" aria-labelledby="lp-merge-title">
      <div className="lp-stage">
        <div className="lp-card lp-merge-copy">
          <h2 id="lp-merge-title" className="lp-h2">
            {t("home.merge.title")}
          </h2>
          <p className="lp-lede">{t("landing.f.3.body")}</p>
        </div>

        <div className="lp-ring">
          <span className="lp-ring-label">{t("home.merge.radius")}</span>
          {REPEATS.map(([x, y]) => (
            <span key={`${x}:${y}`} className="lp-repeat" aria-hidden="true" style={{ "--x": x, "--y": y } as CSSProperties}>
              <CategoryIcon category="pothole" size={22} />
            </span>
          ))}
          <span className="lp-first" aria-hidden="true">
            <CategoryIcon category="pothole" size={30} />
          </span>
          <p className="lp-merged">{t("home.merge.result")}</p>
        </div>
      </div>
    </section>
  );
}
