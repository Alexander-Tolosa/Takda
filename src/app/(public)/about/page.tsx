// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import { ChevronDown, PlusCircle } from "lucide-react";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";

type Item = { title: DictionaryKey; body: DictionaryKey };

const ROLES: Item[] = [
  { title: "landing.roles.resident.title", body: "landing.roles.resident.body" },
  { title: "landing.roles.office.title", body: "landing.roles.office.body" },
];
const PROBLEMS: Item[] = [
  { title: "landing.problem.1.title", body: "landing.problem.1.body" },
  { title: "landing.problem.2.title", body: "landing.problem.2.body" },
  { title: "landing.problem.3.title", body: "landing.problem.3.body" },
];
const FEATURES: Item[] = [
  { title: "landing.f.1.title", body: "landing.f.1.body" },
  { title: "landing.f.2.title", body: "landing.f.2.body" },
  { title: "landing.f.3.title", body: "landing.f.3.body" },
  { title: "landing.f.4.title", body: "landing.f.4.body" },
  { title: "landing.f.5.title", body: "landing.f.5.body" },
  { title: "landing.f.6.title", body: "landing.f.6.body" },
];
const STEPS: Item[] = [
  { title: "landing.how.1.title", body: "landing.how.1.body" },
  { title: "landing.how.2.title", body: "landing.how.2.body" },
  { title: "landing.how.3.title", body: "landing.how.3.body" },
];
const TRUST: Item[] = [
  { title: "landing.trust.1.title", body: "landing.trust.1.body" },
  { title: "landing.trust.2.title", body: "landing.trust.2.body" },
  { title: "landing.trust.3.title", body: "landing.trust.3.body" },
];
const FAQ: { q: DictionaryKey; a: DictionaryKey }[] = [
  { q: "landing.faq.1.q", a: "landing.faq.1.a" },
  { q: "landing.faq.2.q", a: "landing.faq.2.a" },
  { q: "landing.faq.3.q", a: "landing.faq.3.a" },
  { q: "landing.faq.4.q", a: "landing.faq.4.a" },
  { q: "landing.faq.5.q", a: "landing.faq.5.a" },
];

// The printed instruction card: one readable column of ruled sections. The live examples (a running
// register, the three status tags) are the real components, and the sample report comes from the store,
// never typed here.
export default async function AboutPage() {
  const { t } = await getT();
  // The report that has waited longest, so the sample clock is the most telling one.
  const sample = getDemoStore()
    .listBoard({})
    .find((report) => report.status !== "fixed");

  return (
    <article className="about">
      <header className="grid gap-4">
        <h1 className="text-[length:var(--text-h1)]">
          {t("landing.title.a")} {t("landing.title.b")}
        </h1>
        <p className="about-lede">{t("landing.lede")}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href="/report" className="btn btn-primary">
            <PlusCircle aria-hidden="true" size={20} />
            {t("nav.report")}
          </Link>
          <Link href="/" className="map-link">
            {t("landing.cta.board")}
          </Link>
        </div>
      </header>

      <section aria-labelledby="about-roles" className="about-section">
        <h2 id="about-roles">{t("landing.roles.title")}</h2>
        <ul className="about-rows">
          {ROLES.map(({ title, body }) => (
            <li key={title}>
              <Link href="/signin" className="about-row-link">
                <h3>{t(title)}</h3>
                <span>{t(body)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-problem" className="about-section">
        <h2 id="about-problem">{t("landing.problem.title")}</h2>
        <p className="about-lede">{t("landing.problem.lede")}</p>
        <ul className="about-rows">
          {PROBLEMS.map(({ title, body }) => (
            <li key={title} className="about-row">
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
        <p className="about-solution">{t("landing.solution")}</p>
      </section>

      <section aria-labelledby="about-features" className="about-section">
        <h2 id="about-features">{t("landing.f.title")}</h2>
        <p className="about-lede">{t("landing.features.lede")}</p>
        <ul className="about-rows">
          {FEATURES.map(({ title, body }, index) => (
            <li key={title} className="about-row">
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
              {/* The clock and the proof are shown, not only described. */}
              {index === 0 && sample ? (
                <figure className="mt-1 grid justify-items-start gap-1">
                  <Register report={sample} size="row" />
                  <figcaption className="text-sm text-soft">{t("landing.sample")}</figcaption>
                </figure>
              ) : null}
              {index === 1 ? (
                <span className="mt-1">
                  <StatusStamp status="fixed" label={t(STATUS_LABEL_KEY.fixed)} />
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-how" className="about-section">
        <h2 id="about-how">{t("landing.how")}</h2>
        <p className="about-lede">{t("landing.how.lede")}</p>
        {/* The order matters here, so the steps are numbered. */}
        <ol className="about-rows">
          {STEPS.map((step, index) => (
            <li key={step.title} className="about-step">
              <span aria-hidden="true" className="about-step-n">
                {index + 1}
              </span>
              <div>
                <h3 className="text-[1.375rem]">{t(step.title)}</h3>
                <p>{t(step.body)}</p>
                {index === STEPS.length - 1 ? (
                  <ol className="about-statuses">
                    {ReportStatus.options.map((status, at) => (
                      <li key={status} className="flex flex-col items-start gap-1">
                        <StatusStamp status={status} label={t(STATUS_LABEL_KEY[status])} />
                        {at < ReportStatus.options.length - 1 ? <ChevronDown aria-hidden="true" size={18} className="ms-3" /> : null}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-trust" className="about-section">
        <h2 id="about-trust">{t("landing.trust.title")}</h2>
        <p className="about-lede">{t("landing.trust.lede")}</p>
        <ul className="about-rows">
          {TRUST.map(({ title, body }) => (
            <li key={title} className="about-row">
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-faq" className="about-section">
        <h2 id="about-faq">{t("landing.faq.title")}</h2>
        <div className="about-rows about-faq">
          {FAQ.map((item) => (
            <details key={item.q}>
              {/* The chevron comes from the global summary style. */}
              <summary>{t(item.q)}</summary>
              <p>{t(item.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-cta" className="about-cta">
        <h2 id="about-cta" className="text-[length:var(--text-h2)]">
          {t("landing.cta.title")}
        </h2>
        <p>{t("landing.cta.body")}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href="/report" className="btn btn-primary">
            <PlusCircle aria-hidden="true" size={20} />
            {t("nav.report")}
          </Link>
          <Link href="/signin" className="map-link">
            {t("landing.cta.staff")}
          </Link>
        </div>
      </section>
    </article>
  );
}

