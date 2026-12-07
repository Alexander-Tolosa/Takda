// FEATURE: public-board | OWNER: Nizon | STATUS: built
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Eye,
  Lock,
  MapPin,
  PlayCircle,
  PlusCircle,
  ShieldCheck,
  Siren,
  type LucideIcon,
} from "lucide-react";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";

type Item = { title: DictionaryKey; body: DictionaryKey; icon: LucideIcon };

const STEPS: Omit<Item, "icon">[] = [
  { title: "landing.how.1.title", body: "landing.how.1.body" },
  { title: "landing.how.2.title", body: "landing.how.2.body" },
  { title: "landing.how.3.title", body: "landing.how.3.body" },
];
const RESIDENT: DictionaryKey[] = ["landing.res.1", "landing.res.2", "landing.res.3"];
const OFFICE: DictionaryKey[] = ["landing.off.1", "landing.off.2", "landing.off.3"];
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

// A feature block: a short label, a headline, and three plain points. Residents and staff each get
// one, set on alternating sides on a wide screen (after the structure of kasama.space).
function Feature({
  id,
  eyebrow,
  title,
  lede,
  points,
  icon: Icon,
  flip,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede: string;
  points: string[];
  icon: LucideIcon;
  flip?: boolean;
}) {
  return (
    <section aria-labelledby={id} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={`space-y-4 ${flip ? "md:order-2" : ""}`}>
        <p className="text-sm font-bold uppercase tracking-wide text-river">{eyebrow}</p>
        <h2 id={id} className="text-3xl font-semibold md:text-4xl">{title}</h2>
        <p className="text-lg text-soft">{lede}</p>
        <ul className="space-y-3 pt-2">
          {points.map((point) => (
            <li key={point} className="flex gap-3">
              <CheckCircle2 aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-river" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className={`grid aspect-[4/3] place-items-center rounded-xl bg-river-tint ${flip ? "md:order-1" : ""}`}>
        <span className="grid size-24 place-items-center rounded-full bg-paper text-river shadow-lift">
          <Icon size={44} />
        </span>
      </div>
    </section>
  );
}

// The front door. Layout follows kasama.space (a soft hero beside a phone frame, a video slot, a short flow, one block per audience, a trust band, a last call to act) without anything
// Takda does not have: no pricing, no business lists.
export default async function LandingPage() {
  const { t } = await getT();

  return (
    <div className="space-y-20 md:space-y-28">
      <section aria-labelledby="landing-title" className="relative -mx-4 grid items-center gap-12 overflow-hidden px-4 py-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:py-16">
        {/* Soft colour behind the headline, from the palette tokens only. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(40rem 22rem at 15% 0%, var(--color-river-tint), transparent 70%), radial-gradient(34rem 20rem at 90% 10%, var(--color-ochre-tint), transparent 70%)",
          }}
        />
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3 py-1 text-sm font-semibold text-river">
            <MapPin aria-hidden="true" size={16} />
            {t("landing.badge")}
          </p>
          <h1 id="landing-title" className="mt-5 text-4xl font-semibold md:text-6xl">
            {t("landing.title.a")} <span className="text-river">{t("landing.title.b")}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-soft">{t("landing.lede")}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/report" className="btn btn-primary">
              <PlusCircle aria-hidden="true" size={20} />
              {t("nav.report")}
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link href="/board" className="btn btn-quiet">
              <ClipboardList aria-hidden="true" size={20} />
              {t("landing.cta.board")}
            </Link>
          </div>
        </div>

        {/* Placeholder phone: an interactive dashboard preview goes inside this screen later. */}
        <div className="mx-auto w-full max-w-[17rem] rounded-[2.5rem] border-8 border-ink bg-paper p-2 shadow-lift">
          <div aria-hidden="true" className="mx-auto h-5 w-24 rounded-full bg-ink" />
          <div className="mt-2 grid aspect-[9/17] place-items-center rounded-[1.5rem] border-2 border-dashed border-rule bg-wall p-4 text-center">
            <p className="font-semibold text-soft">{t("landing.phone.placeholder")}</p>
          </div>
        </div>
      </section>

      {/* Placeholder: the motion-graphic showcase is embedded here once the system is finished. */}
      <section aria-labelledby="landing-video" className="mx-auto w-full max-w-4xl">
        <h2 id="landing-video" className="mb-6 text-center text-3xl font-semibold md:text-4xl">{t("landing.video.title")}</h2>
        <div className="grid aspect-video place-items-center rounded-xl border-2 border-dashed border-rule bg-paper p-4 text-center">
          <div>
            <PlayCircle aria-hidden="true" size={56} className="mx-auto text-river" />
            <p className="mt-3 font-semibold text-soft">{t("landing.video.placeholder")}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="landing-how" className="space-y-8">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 id="landing-how" className="text-3xl font-semibold md:text-4xl">{t("landing.how")}</h2>
          <p className="text-lg text-soft">{t("landing.how.lede")}</p>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative rounded-xl border border-rule bg-paper p-6">
              {/* The order matters here, so the steps are numbered. */}
              <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-river">
                <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-river text-on-strong">{index + 1}</span>
                {t("landing.how.step", { n: index + 1 })}
              </span>
              <p className="mt-3 font-display text-xl font-semibold">{t(step.title)}</p>
              <p className="mt-1 text-soft">{t(step.body)}</p>
              {index < STEPS.length - 1 ? (
                <ArrowRight aria-hidden="true" size={20} className="absolute -right-3.5 top-1/2 hidden -translate-y-1/2 rounded-full bg-wall text-river md:block" />
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <Feature
        id="landing-residents"
        eyebrow={t("landing.res.eyebrow")}
        title={t("landing.res.title")}
        lede={t("landing.res.lede")}
        points={RESIDENT.map((key) => t(key))}
        icon={Camera}
      />
      <Feature
        id="landing-staff"
        eyebrow={t("landing.off.eyebrow")}
        title={t("landing.off.title")}
        lede={t("landing.off.lede")}
        points={OFFICE.map((key) => t(key))}
        icon={ShieldCheck}
        flip
      />

      <section aria-labelledby="landing-trust" className="space-y-8 rounded-xl bg-ink px-6 py-12 text-on-strong md:px-12">
        <div className="max-w-2xl space-y-3">
          <h2 id="landing-trust" className="text-3xl font-semibold md:text-4xl">{t("landing.trust.title")}</h2>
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

      <section aria-labelledby="landing-faq" className="mx-auto w-full max-w-3xl space-y-4">
        <h2 id="landing-faq" className="text-3xl font-semibold md:text-4xl">{t("landing.faq.title")}</h2>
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

      <section aria-labelledby="landing-cta" className="rounded-xl bg-river px-6 py-12 text-center text-on-strong md:px-12 md:py-16">
        <h2 id="landing-cta" className="text-3xl font-semibold md:text-4xl">{t("landing.cta.title")}</h2>
        <p className="mx-auto mt-3 max-w-prose text-lg text-river-tint">{t("landing.cta.body")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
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
