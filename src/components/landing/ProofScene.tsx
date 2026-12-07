// FEATURE: public-board | OWNER: Deghne | STATUS: built
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import type { T } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";
import { StreetArt } from "./StreetArt";

// The peak of the page. As the visitor scrolls, an example clock climbs; the "after" picture wipes
// across, the pothole is patched, and from there the clock no longer moves. All of it is CSS (landing.css),
// and without scroll animation the scene rests on its finished state.
export function ProofScene({ t }: { t: T }) {
  return (
    <section className="lp-scene lp-proof" aria-labelledby="lp-proof-title">
      <div className="lp-stage">
        <div className="lp-pictures" aria-hidden="true">
          <StreetArt fixed={false} />
          <div className="lp-after">
            <StreetArt fixed />
          </div>
          <span className="lp-seam" />
          <span className="lp-picture-label lp-picture-after">{t("home.proof.after")}</span>
          <span className="lp-picture-label lp-picture-before">{t("home.proof.before")}</span>
        </div>

        <div className="lp-card lp-proof-copy">
          <h2 id="lp-proof-title" className="lp-h2">
            {t("home.proof.title")}
          </h2>
          <p className="lp-note">{t("home.proof.example")}</p>
          <p className="sr-only">{t("home.proof.sr")}</p>
          <p className="lp-example-clock" aria-hidden="true">
            <span className="lp-example-days">{t("clock.d")}</span>
            <span className="lp-example-hours">{t("clock.h")}</span>
          </p>
          <ol className="lp-steps">
            {ReportStatus.options.map((status) => (
              <li key={status} data-step={status}>
                <StatusStamp status={status} label={t(STATUS_LABEL_KEY[status])} />
              </li>
            ))}
          </ol>
          <p className="lp-lede">{t("landing.f.2.body")}</p>
          <p className="lp-stopped">{t("home.proof.stopped")}</p>
        </div>
      </div>
    </section>
  );
}
