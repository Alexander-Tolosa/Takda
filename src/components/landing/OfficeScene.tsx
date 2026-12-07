// FEATURE: public-board | OWNER: Deghne | STATUS: built
import Link from "next/link";
import type { T } from "@/lib/i18n/server";
import { Responder } from "@/lib/schemas/report";

// The quiet passage after the peak: who holds a report, and what the public numbers will never do.
export function OfficeScene({ t }: { t: T }) {
  return (
    <section className="lp-office" aria-labelledby="lp-office-title">
      <h2 id="lp-office-title" className="lp-h2">
        {t("home.office.title")}
      </h2>
      <p className="lp-lede">{t("landing.f.4.body")}</p>
      <ul className="lp-relay">
        {Responder.options.map((responder) => (
          <li key={responder}>{t(`responder.${responder}`)}</li>
        ))}
      </ul>
      <dl className="lp-promises">
        <div>
          <dt>{t("landing.f.5.title")}</dt>
          <dd>{t("landing.f.5.body")}</dd>
        </div>
        <div>
          <dt>{t("landing.trust.1.title")}</dt>
          <dd>{t("landing.trust.1.body")}</dd>
        </div>
        <div>
          <dt>{t("landing.f.6.title")}</dt>
          <dd>{t("landing.f.6.body")}</dd>
        </div>
      </dl>
      <Link href="/signin" className="btn btn-quiet lp-staff">
        {t("landing.cta.staff")}
      </Link>
    </section>
  );
}
