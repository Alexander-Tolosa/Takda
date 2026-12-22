// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { T } from "@/lib/i18n/server";
import { CityPlane } from "./CityPlane";
import { FileReportLink } from "./FileReportLink";

// The city pulls back, and the page ends on the one thing to do.
export function CloseScene({ t }: { t: T }) {
  return (
    <>
      <section className="lp-close" aria-labelledby="lp-close-title">
        <div className="lp-sky" aria-hidden="true">
          <CityPlane />
        </div>
        <div className="lp-card lp-close-copy">
          <h2 id="lp-close-title" className="lp-title">
            {t("home.close.title")}
          </h2>
          <p className="lp-lede">{t("landing.cta.body")}</p>
          <FileReportLink label={t("nav.report")} className="lp-cta-large" />
          <Link href="/about" className="lp-link">
            {t("landing.how")}
          </Link>
        </div>
      </section>
      <footer className="lp-footer">
        <p className="lp-emergency">{t("footer.emergency")}</p>
        <p>{t("footer.credits")}</p>
        <Link href="/privacy" className="inline-flex min-h-11 items-center">{t("privacy.title")}</Link>
      </footer>
    </>
  );
}
