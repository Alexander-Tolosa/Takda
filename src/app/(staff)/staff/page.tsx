// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import Link from "next/link";
import { Download, Eye, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { CategoryBars } from "@/components/CategoryBars";
import { Notice } from "@/components/Notice";
import { ReportRow } from "@/components/ReportRow";
import { SubmitButton } from "@/components/SubmitButton";
import { WeeklyChart } from "@/components/WeeklyChart";
import { requireStaff } from "@/lib/auth/staff";
import { officeCategoryStats, officeWeekly } from "@/lib/data/officeStats";
import { activity, listHeld, officeSummary } from "@/lib/data/staffReports";
import { getT, type T } from "@/lib/i18n/server";
import { flashMessage } from "./act";
import { acknowledgeReport } from "./actions";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["overview.title"] };

// Compares this calendar week with the last one, in words as well as a symbol, and never in red:
// a bigger number is not "bad". It is this office's own figure, never set against another office
// (CLAUDE.md rule 11).
function Change({ now, before, t }: { now: number; before: number; t: T }) {
  const diff = now - before;
  const Icon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;
  return (
    <p className="mt-1 flex items-center gap-1 text-sm text-soft">
      <Icon aria-hidden="true" size={16} />
      {diff === 0 ? t("kpi.same") : t(diff > 0 ? "kpi.more" : "kpi.fewer", { n: Math.abs(diff) })}
    </p>
  );
}

export default async function StaffOverviewPage({ searchParams }: { searchParams: Promise<{ flash?: string; range?: string }> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const query = await searchParams;
  const flash = flashMessage(query.flash);
  // Four weeks or eight; anything else in the address falls back to eight.
  const range = query.range === "4" ? 4 : 8;
  const [summary, held, recent, weeks, categories] = await Promise.all([
    officeSummary(staff),
    listHeld(staff),
    activity(staff, 5),
    officeWeekly(),
    officeCategoryStats(),
  ]);
  const waiting = held.filter((report) => report.status === "received").slice(0, 5);
  const thisWeek = weeks.at(-1) ?? { weekStart: "", filed: 0, closed: 0 };
  const lastWeek = weeks.at(-2) ?? thisWeek;
  const format = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-(length:--text-h1)">{t("overview.title")}</h1>
          <p className="mt-1 max-w-prose text-soft">{t("overview.lede")} {t(`staff.scope.${staff.responder}`, { name: staff.name })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label={t("range.label")}>
            <ul className="toggle">
              {([4, 8] as const).map((weeksShown) => (
                <li key={weeksShown}>
                  <Link href={weeksShown === 8 ? "/staff" : `/staff?range=${weeksShown}`} aria-current={range === weeksShown ? "true" : undefined} className={`btn ${range === weeksShown ? "btn-selected" : "btn-quiet"}`}>
                    {t(`range.${weeksShown}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href="/staff/export" className="btn btn-primary" download>
            <Download aria-hidden="true" size={18} />
            {t("export.button")}
          </a>
        </div>
      </header>

      {flash ? (
        <Notice tone={flash.isError ? "error" : "ok"}>{t(flash.key)}</Notice>
      ) : null}

      {/* The numbers an office checks first, in one panel. Only the weekly ones carry a comparison. */}
      <dl className="panel grid grid-cols-2 lg:grid-cols-5">
        <div className="p-4">
          <dt className="text-sm font-bold text-soft">{t("staff.sum.needs")}</dt>
          <dd className="clock-digits mt-1 text-4xl">{summary.needsAction}</dd>
        </div>
        <div className="border-l border-line p-4">
          <dt className="text-sm font-bold text-soft">{t("staff.sum.open")}</dt>
          <dd className="clock-digits mt-1 text-4xl">{summary.open}</dd>
        </div>
        <div className="border-t border-line p-4 lg:border-l lg:border-t-0">
          <dt className="text-sm font-bold text-soft">{t("kpi.filed")}</dt>
          <dd className="clock-digits mt-1 text-4xl">{thisWeek.filed}</dd>
          <Change now={thisWeek.filed} before={lastWeek.filed} t={t} />
        </div>
        <div className="border-l border-t border-line p-4 lg:border-t-0">
          <dt className="text-sm font-bold text-soft">{t("staff.sum.closed")}</dt>
          <dd className="clock-digits mt-1 text-4xl">{thisWeek.closed}</dd>
          <Change now={thisWeek.closed} before={lastWeek.closed} t={t} />
        </div>
        <div className="col-span-2 border-t border-line p-4 lg:col-span-1 lg:border-l lg:border-t-0">
          <dt className="text-sm font-bold text-soft">{t("staff.sum.passed")}</dt>
          <dd className="clock-digits mt-1 text-4xl">{summary.passedOnThisWeek}</dd>
        </div>
      </dl>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="trend" className="panel space-y-3 p-5">
          <div>
            <h2 id="trend" className="text-2xl">{t("overview.trend")}</h2>
            <p className="text-sm text-soft">{t("overview.trend.lede")}</p>
          </div>
          <WeeklyChart weeks={weeks.slice(-range)} t={t} />
        </section>
        <section aria-labelledby="by-category" className="panel space-y-3 p-5">
          <div>
            <h2 id="by-category" className="text-2xl">{t("overview.byCategory")}</h2>
            <p className="text-sm text-soft">{t("overview.byCategory.lede")}</p>
          </div>
          {categories.length === 0 ? <p className="text-soft">{t("analytics.empty")}</p> : <CategoryBars rows={categories} t={t} />}
          <Link href="/staff/analytics" className="inline-flex min-h-11 items-center font-bold">{t("overview.moreInsights")}</Link>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="attention" className="panel p-5">
          <h2 id="attention" className="mb-2 text-2xl">{t("overview.attention")}</h2>
          {waiting.length === 0 ? (
            <p className="rounded-housing border border-dashed border-line p-6 text-center">{t("overview.attention.empty")}</p>
          ) : (
            <ul className="ledger">
              {waiting.map((report) => (
                <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
                  {/* The first job is one tap here; closing needs photos, so it stays on the report page. */}
                  <form action={acknowledgeReport}>
                    <input type="hidden" name="id" value={report.id} />
                    <input type="hidden" name="back" value="dashboard" />
                    <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
                      <Eye aria-hidden="true" size={20} />
                      {t("staff.ack")}
                    </SubmitButton>
                  </form>
                </ReportRow>
              ))}
            </ul>
          )}
          <Link href="/staff/reports" className="mt-2 inline-flex min-h-11 items-center font-bold">{t("overview.allReports")}</Link>
        </section>

        <section aria-labelledby="recent" className="panel p-5">
          <h2 id="recent" className="mb-2 text-2xl">{t("overview.recent")}</h2>
          {recent.length === 0 ? (
            <p className="rounded-housing border border-dashed border-line p-6 text-center">{t("overview.recent.empty")}</p>
          ) : (
            <ol className="ledger">
              {recent.map((item) => (
                <li key={item.id} className="py-3">
                  <p className="font-bold">
                    {t(`activity.${item.kind}`, { category: t(`category.${item.category}`), barangay: item.barangay_name, other: item.other ? t(`responder.${item.other}`) : "" })}
                  </p>
                  <p className="text-sm text-soft"><time dateTime={item.created_at}>{format.format(new Date(item.created_at))}</time></p>
                </li>
              ))}
            </ol>
          )}
          <Link href="/staff/audit" className="mt-2 inline-flex min-h-11 items-center font-bold">{t("overview.fullLog")}</Link>
        </section>
      </div>
    </div>
  );
}
