// FEATURE: public-board | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Check, Clock, Layers, PlusCircle, Route, Scale, Signal, type LucideIcon } from "lucide-react";
import { readOpenReports } from "@/components/landing/readOpenReports";
import { LogoMark } from "@/components/Logo";
import { Register } from "@/components/register/Register";
import { StatusStamp, STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { dictionary, type DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";

export const metadata: Metadata = { title: dictionary["nav.about"] };

type Item = { title: DictionaryKey; body: DictionaryKey };

// Residents have no sign-in: their way back is the list of what this phone filed.
const ROLES: (Item & { href: string })[] = [
  { title: "landing.roles.resident.title", body: "landing.roles.resident.body", href: "/me" },
  { title: "landing.roles.office.title", body: "landing.roles.office.body", href: "/signin" },
];
const PROBLEMS: Item[] = [
  { title: "landing.problem.1.title", body: "landing.problem.1.body" },
  { title: "landing.problem.2.title", body: "landing.problem.2.body" },
  { title: "landing.problem.3.title", body: "landing.problem.3.body" },
];
const FEATURES: (Item & { Icon: LucideIcon })[] = [
  { title: "landing.f.1.title", body: "landing.f.1.body", Icon: Clock },
  { title: "landing.f.2.title", body: "landing.f.2.body", Icon: Camera },
  { title: "landing.f.3.title", body: "landing.f.3.body", Icon: Layers },
  { title: "landing.f.4.title", body: "landing.f.4.body", Icon: Route },
  { title: "landing.f.5.title", body: "landing.f.5.body", Icon: Scale },
  { title: "landing.f.6.title", body: "landing.f.6.body", Icon: Signal },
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

// Ten reports of one pothole, scattered around the spot, in percent of the drawing.
const REPEATS = [
  [-38, -18], [-22, 30], [-8, -34], [6, 22], [20, -26],
  [34, 12], [40, -8], [-34, 8], [14, 36], [-16, -4],
] as const;

// What each missing thing looks like. Pictures only: the words beside them carry the meaning.
function Missing({ at, unit }: { at: number; unit: { d: string; h: string } }) {
  if (at === 0) {
    return (
      <p className="story-noclock" aria-hidden="true">
        --<small>{unit.d}</small> --<small>{unit.h}</small>
      </p>
    );
  }
  if (at === 1) {
    return (
      <div className="story-noproof" aria-hidden="true">
        <Camera size={40} strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <div className="story-repeats" aria-hidden="true">
      {REPEATS.map(([x, y]) => (
        <span key={`${x}:${y}`} style={{ "--x": x, "--y": y } as CSSProperties} />
      ))}
    </div>
  );
}

// The story of a set time (takdang oras), told as a page to read: quieter than the landing page on
// purpose. The clock is a real report from the board, never typed here, and the only picture of a
// repair is labelled as drawn.
export default async function AboutPage() {
  const { t } = await getT();
  // The report that has waited longest, so the sample clock is the most telling one.
  const sample = (await readOpenReports())[0];
  const unit = { d: t("clock.d"), h: t("clock.h") };

  return (
    <article className="story">
      <header className="story-open">
        <div className="story-intro">
          <h1>
            {t("landing.title.a")} <span>{t("landing.title.b")}</span>
          </h1>
          <p className="story-lede">{t("landing.lede")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/report" className="btn btn-primary">
              <PlusCircle aria-hidden="true" size={20} />
              {t("nav.report")}
            </Link>
            <Link href="/board" className="map-link">
              {t("landing.cta.board")}
            </Link>
          </div>
        </div>
        {/* The name, set like a dictionary entry under its mark, as tall as the words beside it. */}
        <div className="story-name">
          <LogoMark size={56} />
          <dl>
            <dt lang="fil">{t("about.name.word")}</dt>
            <dd>{t("about.name.meaning")}</dd>
          </dl>
        </div>
      </header>

      <section aria-labelledby="about-problem" className="story-section">
        <h2 id="about-problem" className="story-h2">
          {t("landing.problem.title")}
        </h2>
        <p className="story-lede">{t("landing.problem.lede")}</p>
        <ul className="story-problems">
          {PROBLEMS.map(({ title, body }, at) => (
            <li key={title}>
              <Missing at={at} unit={unit} />
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="story-turn">{t("landing.solution")}</p>

      <section aria-labelledby="about-how" className="story-section">
        <h2 id="about-how" className="story-h2">
          {t("landing.how")}
        </h2>
        <p className="story-lede">{t("landing.how.lede")}</p>
        {/* One line runs from the report to the proof. The order matters, so the steps are numbered. */}
        <ol className="story-line">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true" className="story-stop">
                {index + 1}
              </span>
              <div className="story-step">
                <h3>{t(step.title)}</h3>
                <p>{t(step.body)}</p>
                {index === STEPS.length - 1 ? (
                  <ol className="story-statuses">
                    {ReportStatus.options.map((status, at) => (
                      <li key={status}>
                        <StatusStamp status={status} label={t(STATUS_LABEL_KEY[status])} />
                        {at < ReportStatus.options.length - 1 ? <ArrowRight aria-hidden="true" size={16} /> : null}
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
              {index === 0 ? (
                <div className="story-scene story-pindrop" aria-hidden="true">
                  <span />
                </div>
              ) : null}
              {index === 1 && sample ? (
                <figure className="story-scene story-running">
                  <Register report={sample} size="large" />
                  <figcaption>{t("landing.sample")}</figcaption>
                </figure>
              ) : null}
              {index === 2 ? (
                <figure className="story-scene story-proof">
                  <div>
                    <Image src="/landing/proof-poster.webp" alt={t("about.proof.alt")} fill sizes="(min-width: 48rem) 18rem, 100vw" />
                    {/* So the dark patch reads as repaired, not as a hole. */}
                    <span className="story-check" aria-hidden="true">
                      <Check size={18} strokeWidth={3} />
                    </span>
                  </div>
                  <figcaption>{t("home.proof.example")}</figcaption>
                </figure>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-features" className="story-section">
        <h2 id="about-features" className="story-h2">
          {t("landing.f.title")}
        </h2>
        <p className="story-lede">{t("landing.features.lede")}</p>
        <ul className="story-features">
          {FEATURES.map(({ title, body, Icon }) => (
            <li key={title}>
              <Icon aria-hidden="true" size={28} strokeWidth={1.75} />
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-trust" className="story-section story-trust">
        <div>
          <h2 id="about-trust" className="story-h2">
            {t("landing.trust.title")}
          </h2>
          <p className="story-lede">{t("landing.trust.lede")}</p>
        </div>
        <ul>
          {TRUST.map(({ title, body }) => (
            <li key={title}>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-roles" className="story-section">
        <h2 id="about-roles" className="story-h2">
          {t("landing.roles.title")}
        </h2>
        <ul className="story-doors">
          {ROLES.map(({ title, body, href }) => (
            <li key={title}>
              <Link href={href}>
                <h3>{t(title)}</h3>
                <span>{t(body)}</span>
                <ArrowRight aria-hidden="true" size={28} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-faq" className="story-section story-faq">
        <h2 id="about-faq" className="story-h2">
          {t("landing.faq.title")}
        </h2>
        <div>
          {FAQ.map((item) => (
            <details key={item.q}>
              {/* The chevron comes from the global summary style. */}
              <summary>{t(item.q)}</summary>
              <p>{t(item.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-cta" className="story-section story-end">
        <h2 id="about-cta" className="story-h2">
          {t("landing.cta.title")}
        </h2>
        <p className="story-lede">{t("landing.cta.body")}</p>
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
