// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Image from "next/image";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import type { T } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";

// The peak of the page. As the visitor scrolls, an example clock climbs; the "after" photo drops
// on top of the "before" one like a print, and from there the clock no longer moves. All of it is CSS (landing.css),
// and without scroll animation the scene rests on its finished state.
export function ProofScene({ t }: { t: T }) {
  return (
    <section className="lp-scene lp-proof" aria-labelledby="lp-proof-title">
      <div className="lp-stage">
        <div className="lp-pictures">
          <div className="lp-prints">
            <figure className="lp-photo lp-before">
              <Image src="/landing/proof-before.jpg" alt={t("home.proof.beforeAlt")} fill sizes="(min-width: 64rem) 45vw, 80vw" />
              <figcaption className="lp-picture-label">{t("home.proof.before")}</figcaption>
            </figure>
            <figure className="lp-photo lp-after">
              <Image src="/landing/proof-after.jpg" alt={t("home.proof.afterAlt")} fill sizes="(min-width: 64rem) 45vw, 80vw" />
              <figcaption className="lp-picture-label">{t("home.proof.after")}</figcaption>
            </figure>
          </div>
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
