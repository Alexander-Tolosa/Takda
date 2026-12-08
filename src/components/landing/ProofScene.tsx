// FEATURE: public-board | OWNER: Deghne | STATUS: built
import { Check } from "lucide-react";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import type { T } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";
import { ProofRoad } from "./ProofRoad";

// The peak of the page. As the visitor scrolls, an example clock climbs while a 3D street (ProofRoad)
// shows a pothole being patched; at Fixed the clock stops and nothing moves again. The clock, steps and
// labels are CSS (landing.css); both rest on the finished state without scroll animation.
export function ProofScene({ t }: { t: T }) {
  return (
    <section className="lp-scene lp-proof" aria-labelledby="lp-proof-title">
      <div className="lp-stage">
        <div className="lp-pictures">
          <div className="lp-frame">
            <ProofRoad label={t("home.proof.sceneAlt")} />
            <span className="lp-road-chip" data-chip="before" aria-hidden="true">
              {t("home.proof.before")}
            </span>
            <span className="lp-road-chip" data-chip="after" aria-hidden="true">
              {t("home.proof.after")}
            </span>
            <span className="lp-road-check" aria-hidden="true">
              <Check size={28} strokeWidth={3} />
            </span>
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
