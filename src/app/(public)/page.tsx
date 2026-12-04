// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
import Link from "next/link";
import {
  BadgeCheck,
  ClipboardList,
  Clock,
  Copy,
  Eye,
  FileQuestion,
  Forward,
  Hourglass,
  Lock,
  PlusCircle,
  Scale,
  ShieldCheck,
  SignalLow,
  Siren,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ReportRow } from "@/components/ReportRow";
import { STATUS_LABEL_KEY } from "@/components/StatusStamp";
import { getDemoStore } from "@/lib/demo/store";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";
import { ReportStatus } from "@/lib/schemas/report";

type Item = { title: DictionaryKey; body: DictionaryKey; icon: LucideIcon };

const ROLES: { href: string; title: DictionaryKey; body: DictionaryKey; icon: LucideIcon }[] = [
  { href: "/signin", title: "landing.roles.resident.title", body: "landing.roles.resident.body", icon: UserRound },
  { href: "/signin", title: "landing.roles.office.title", body: "landing.roles.office.body", icon: ShieldCheck },
];
const PROBLEMS: Item[] = [
  { title: "landing.problem.1.title", body: "landing.problem.1.body", icon: Hourglass },
  { title: "landing.problem.2.title", body: "landing.problem.2.body", icon: FileQuestion },
  { title: "landing.problem.3.title", body: "landing.problem.3.body", icon: Copy },
];
const FEATURES: Item[] = [
  { title: "landing.f.1.title", body: "landing.f.1.body", icon: Clock },
  { title: "landing.f.2.title", body: "landing.f.2.body", icon: BadgeCheck },
  { title: "landing.f.3.title", body: "landing.f.3.body", icon: Users },
  { title: "landing.f.4.title", body: "landing.f.4.body", icon: Forward },
  { title: "landing.f.5.title", body: "landing.f.5.body", icon: Scale },
  { title: "landing.f.6.title", body: "landing.f.6.body", icon: SignalLow },
];
const STEPS: Omit<Item, "icon">[] = [
  { title: "landing.how.1.title", body: "landing.how.1.body" },
  { title: "landing.how.2.title", body: "landing.how.2.body" },
  { title: "landing.how.3.title", body: "landing.how.3.body" },
];
const TRUST: Item[] = [
  { title: "landing.trust.1.title", body: "landing.trust.1.body", icon: Lock },
  { title: "landing.trust.2.title", body: "landing.trust.2.body", icon: Siren },
  { title: "landing.trust.3.title", body: "landing.trust.3.body", icon: Eye },
];
const FAQ: { q: DictionaryKey; a: DictionaryKey }[] = [
  { q: "landing.faq.1.q", a: "landing.faq.1.a" },
  { q: "landing.faq.2.q", a: "landing.faq.2.a" },
  { q: "landing.faq.3.q", a: "landing.faq.3.a" },
  { q: "landing.faq.4.q", a: "landing.faq.4.a" },
  { q: "landing.faq.5.q", a: "landing.faq.5.a" },
];

// The front door, laid out like a national service page (after e.gov.ph): a plain hero with three
// facts, the problem, the answer, what it does, three steps, why to trust it, questions, one last call
// to act. The numbers and the sample report come from the store, never typed here.
export default async function LandingPage() {
  const { t } = await getT();
  const store = getDemoStore();
  const counts = store.countByStatus();
  // The report that has waited longest, so the sample clock is the most telling one.
  const sample = store.listBoard({}).find((report) => report.status !== "fixed");

  return (
    <div className="space-y-20 md:space-y-28">
      <section aria-labelledby="landing-title" className="grid items-center gap-10 py-4 md:grid-cols-[1.1fr_1fr] md:py-10">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-river-tint px-3 py-1 text-sm font-semibold text-river">
            <ShieldCheck aria-hidden="true" size={16} />
            {t("landing.badge")}
          </p>
          <h1 id="landing-title" className="text-4xl font-semibold md:text-6xl">
            {t("landing.title.a")} <span className="text-river">{t("landing.title.b")}</span>
          </h1>
          <p className="max-w-prose text-lg text-soft">{t("landing.lede")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/report" className="btn btn-primary">
              <PlusCircle aria-hidden="true" size={20} />
              {t("nav.report")}
            </Link>
            <Link href="/board" className="btn btn-quiet">
              <ClipboardList aria-hidden="true" size={20} />
              {t("landing.cta.board")}
            </Link>
          </div>
          <dl aria-label={t("landing.live")} className="flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-6">
            {ReportStatus.options.map((status) => (
              <div key={status}>
                <dd className="clock-digits text-4xl text-river">{counts[status]}</dd>
                <dt className="mt-1 text-sm font-semibold uppercase tracking-wide text-soft">{t(STATUS_LABEL_KEY[status])}</dt>
              </div>
            ))}
          </dl>
        </div>

        {sample ? (
          <figure className="space-y-3">
            <div className="rounded-xl border border-rule bg-paper p-3 shadow-lift">
              <ul className="ledger">
                <ReportRow report={sample} t={t} href={`/reports/${sample.id}`} />
              </ul>
            </div>
            <figcaption className="text-sm text-soft">{t("landing.sample")}</figcaption>
          </figure>
        ) : null}
      </section>

      <section aria-labelledby="landing-roles" className="space-y-6">
        <h2 id="landing-roles" className="text-3xl font-semibold md:text-4xl">
          {t("landing.roles.title")}
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {ROLES.map(({ href, title, body, icon: Icon }) => (
            <li key={title}>
              <Link href={href} className="flex h-full items-start gap-4 rounded-xl border border-rule bg-paper p-6 text-ink no-underline shadow-lift hover:border-river">
                <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-river-tint text-river">
                  <Icon aria-hidden="true" size={26} />
                </span>
                <span>
                  <span className="block font-display text-xl font-semibold">{t(title)}</span>
                  <span className="mt-1 block text-soft">{t(body)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="landing-problem" className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <h2 id="landing-problem" className="text-3xl font-semibold md:text-4xl">
            {t("landing.problem.title")}
          </h2>
          <p className="text-lg text-soft">{t("landing.problem.lede")}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {PROBLEMS.map(({ title, body, icon: Icon }) => (
            <li key={title} className="rounded-xl bg-brick-tint p-6">
              <span className="grid size-11 place-items-center rounded-lg bg-paper text-brick">
                <Icon aria-hidden="true" size={22} />
              </span>
              <p className="mt-4 font-display text-xl font-semibold">{t(title)}</p>
              <p className="mt-1 text-ink">{t(body)}</p>
            </li>
          ))}
        </ul>
        <div className="rounded-xl bg-river px-6 py-12 text-center text-on-strong md:px-12 md:py-16">
          <p className="mx-auto max-w-3xl font-display text-2xl font-semibold md:text-4xl">{t("landing.solution")}</p>
        </div>
      </section>

      <section aria-labelledby="landing-features" className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <h2 id="landing-features" className="text-3xl font-semibold md:text-4xl">
            {t("landing.f.title")}
          </h2>
          <p className="text-lg text-soft">{t("landing.features.lede")}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ title, body, icon: Icon }) => (
            <li key={title} className="rounded-xl border border-rule bg-paper p-6">
              <span className="grid size-11 place-items-center rounded-lg bg-river-tint text-river">
                <Icon aria-hidden="true" size={22} />
              </span>
              <p className="mt-4 font-display text-xl font-semibold">{t(title)}</p>
              <p className="mt-1 text-soft">{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="landing-how" className="space-y-8">
        <div className="max-w-2xl space-y-3">
          <h2 id="landing-how" className="text-3xl font-semibold md:text-4xl">
            {t("landing.how")}
          </h2>
          <p className="text-lg text-soft">{t("landing.how.lede")}</p>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="border-t-4 border-river pt-4">
              {/* The order matters here, so the steps are numbered. */}
              <span aria-hidden="true" className="clock-digits text-5xl text-river opacity-25">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="mt-2 font-display text-xl font-semibold">{t(step.title)}</p>
              <p className="mt-1 text-soft">{t(step.body)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="landing-trust" className="space-y-8 rounded-xl bg-ink px-6 py-12 text-on-strong md:px-12">
        <div className="max-w-2xl space-y-3">
          <h2 id="landing-trust" className="text-3xl font-semibold md:text-4xl">
            {t("landing.trust.title")}
          </h2>
          <p className="text-lg text-river-tint">{t("landing.trust.lede")}</p>
        </div>
        <ul className="grid gap-8 md:grid-cols-3">
          {TRUST.map(({ title, body, icon: Icon }) => (
            <li key={title}>
              <Icon aria-hidden="true" size={28} className="text-river-tint" />
              <p className="mt-3 font-display text-xl font-semibold">{t(title)}</p>
              <p className="mt-1 text-river-tint">{t(body)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="landing-faq" className="max-w-3xl space-y-4">
        <h2 id="landing-faq" className="text-3xl font-semibold md:text-4xl">
          {t("landing.faq.title")}
        </h2>
        <div className="ledger">
          {FAQ.map((item) => (
            <details key={item.q} className="py-1">
              {/* The chevron comes from the global summary style. */}
              <summary className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-lg font-semibold">{t(item.q)}</summary>
              <p className="max-w-prose pb-3 text-soft">{t(item.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="landing-cta" className="rounded-xl bg-river px-6 py-12 text-on-strong md:px-12 md:py-16">
        <h2 id="landing-cta" className="text-3xl font-semibold md:text-4xl">
          {t("landing.cta.title")}
        </h2>
        <p className="mt-3 max-w-prose text-lg text-river-tint">{t("landing.cta.body")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/report" className="btn border-paper bg-paper text-river">
            <PlusCircle aria-hidden="true" size={20} />
            {t("nav.report")}
          </Link>
          <Link href="/signin" className="btn border-paper text-on-strong hover:bg-river-deep">
            <ShieldCheck aria-hidden="true" size={20} />
            {t("landing.cta.staff")}
          </Link>
        </div>
      </section>
    </div>
  );
}
