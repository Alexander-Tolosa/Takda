// FEATURE: public-board | OWNER: Deghne | STATUS: built
import type { CSSProperties } from "react";
import { Eye, Inbox } from "lucide-react";
import { OpeningLoader } from "@/components/loader/OpeningLoader";
import { Register } from "@/components/register/Register";
import { ILOILO_BOX } from "@/lib/rules/geo";
import { projectPoint } from "@/lib/rules/project";
import type { T } from "@/lib/i18n/server";
import type { BoardReport } from "@/lib/schemas/report";
import { CityPlane, placeOnCity } from "./CityPlane";
import { FileReportLink } from "./FileReportLink";
import { NARROW_LABEL, pickLabels, WIDE_LABEL } from "./labels";
import { MotionToggle } from "./MotionToggle";

// `open` arrives longest wait first, so the pins land in the order the reports were filed, and the
// longest waits are the ones that get a running clock. The city is drawn smaller below 1024 px, so
// fewer labels fit there (CSS shows one set or the other).
export function HeroScene({ open, t }: { open: BoardReport[]; t: T }) {
  const oldest = open[0];
  const points = open.map((report) => projectPoint(report, ILOILO_BOX));
  const wide = pickLabels(points, 4, WIDE_LABEL);
  const narrow = pickLabels(points, 3, NARROW_LABEL);

  return (
    <section className="lp-hero" aria-labelledby="lp-title">
      <div className="lp-sky" aria-hidden="true">
        {/* The drift moves this wrapper, because the plane itself already moves with the scroll. */}
        <div className="lp-drift">
          <CityPlane>
            {open.map((report, index) => (
              <span
                key={report.id}
                className="lp-pin"
                data-status={report.status}
                style={{ ...placeOnCity(report), "--i": index } as CSSProperties}
              >
                {wide.has(index) || narrow.has(index) ? (
                  <span
                    className="lp-pin-tag"
                    data-wide={wide.has(index) ? "" : undefined}
                    data-narrow={narrow.has(index) ? [...narrow].indexOf(index) + 1 : undefined}
                  >
                    {/* The board's pins carry the status icon, so these do too. */}
                    {report.status === "acknowledged" ? <Eye size={14} /> : <Inbox size={14} />}
                    <Register report={report} size="live" />
                  </span>
                ) : null}
              </span>
            ))}
          </CityPlane>
        </div>
      </div>
      <OpeningLoader />

      {/* The city's name lettered on the map like a printed map's place name. Screen readers hear
          it in the card instead. */}
      <p className="lp-city-name" aria-hidden="true">
        {t("landing.city")}
      </p>

      <div className="lp-card lp-hero-copy">
        <p className="sr-only">{t("landing.badge")}</p>
        <h1 id="lp-title" className="lp-title">
          {t("landing.title.a")} <span>{t("landing.title.b")}</span>
        </h1>
        <p className="lp-lede">{t("brand.tagline")}</p>
        <FileReportLink label={t("nav.report")} className="lp-cta-large" />
        <div className="lp-live" data-status={oldest?.status}>
          {oldest ? (
            <>
              <span className="lp-live-count">
                <span className="lp-live-dot" aria-hidden="true" />
                {open.length === 1 ? t("home.open.one") : t("home.open.many", { n: open.length })}
              </span>
              <span className="lp-live-oldest">
                {t("home.oldest")}
                <Register report={oldest} size="live" />
              </span>
            </>
          ) : null}
          <MotionToggle />
        </div>
      </div>
    </section>
  );
}
