// FEATURE: public-board | OWNER: Deghne | STATUS: built
import type { CSSProperties } from "react";
import { Eye, Inbox } from "lucide-react";
import { Register } from "@/components/register/Register";
import type { T } from "@/lib/i18n/server";
import type { BoardReport } from "@/lib/schemas/report";
import { CityPlane, placeOnCity } from "./CityPlane";
import { FileReportLink } from "./FileReportLink";

// Only the longest waits carry a time, so the labels never pile on top of each other.
const LABELLED = 4;

export function HeroScene({ open, t }: { open: BoardReport[]; t: T }) {
  return (
    <section className="lp-hero" aria-labelledby="lp-title">
      <div className="lp-sky" aria-hidden="true">
        <CityPlane>
          {open.map((report, index) => (
            <span
              key={report.id}
              className="lp-pin"
              data-status={report.status}
              style={{ ...placeOnCity(report), "--i": index } as CSSProperties}
            >
              {index < LABELLED ? (
                <span className="lp-pin-tag">
                  {/* The board's pins carry the status icon, so these do too. */}
                  {report.status === "acknowledged" ? <Eye size={14} /> : <Inbox size={14} />}
                  <Register report={report} size="row" />
                </span>
              ) : null}
            </span>
          ))}
        </CityPlane>
      </div>

      <div className="lp-card lp-hero-copy">
        <h1 id="lp-title" className="lp-title">
          {t("landing.title.a")} <span>{t("landing.title.b")}</span>
        </h1>
        <p className="lp-lede">{t("brand.tagline")}</p>
        <FileReportLink label={t("nav.report")} className="lp-cta-large" />
        {open.length > 0 ? <p className="lp-note">{t("home.pins", { n: open.length })}</p> : null}
      </div>
    </section>
  );
}
