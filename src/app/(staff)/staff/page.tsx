// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { Eye, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { CategoryBars } from "@/components/CategoryBars";
import { ReportRow } from "@/components/ReportRow";
import { SubmitButton } from "@/components/SubmitButton";
import { WeeklyChart } from "@/components/WeeklyChart";
import { requireStaff } from "@/lib/auth/staff";
import { officeCategoryStats, officeWeekly } from "@/lib/data/officeStats";
import { activity, listHeld, officeSummary } from "@/lib/data/staffReports";
import { getT, type T } from "@/lib/i18n/server";
import { flashMessage } from "./act";
import { acknowledgeReport } from "./actions";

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

export default async function StaffOverviewPage({ searchParams }: { searchParams: Promise<{ flash?: string }> }) {
  const staff = await requireStaff();
  const { t } = await getT();
  const flash = flashMessage((await searchParams).flash);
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
      <header>
        <h1 className="text-4xl font-semibold md:text-5xl">{t("overview.title")}</h1>
        <p className="mt-1 max-w-prose text-soft">{t(`staff.scope.${staff.responder}`, { name: staff.name })}</p>
      </header>

      {flash ? (
        <p role={flash.isError ? "alert" : "status"} className={`border-2 p-3 font-semibold ${flash.isError ? "border-brick bg-brick-tint" : "border-moss-deep bg-moss-tint"}`}>
          {t(flash.key)}
        </p>
      ) : null}

      {/* The four numbers an office checks first. Only the weekly ones carry a comparison. */}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-y-2 border-ink py-4 lg:grid-cols-4">
        <div>
          <dt className="text-sm font-bold text-soft">{t("staff.sum.needs")}</dt>
          <dd className="clock-digits text-4xl">{summary.needsAction}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-soft">{t("staff.sum.open")}</dt>
          <dd className="clock-digits text-4xl">{summary.open}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold text-soft">{t("kpi.filed")}</dt>
          <dd className="clock-digits text-4xl">{thisWeek.filed}</dd>
          <Change now={thisWeek.filed} before={lastWeek.filed} t={t} />
        </div>
        <div>
          <dt className="text-sm font-bold text-soft">{t("staff.sum.closed")}</dt>
          <dd className="clock-digits text-4xl">{thisWeek.closed}</dd>
          <Change now={thisWeek.closed} before={lastWeek.closed} t={t} />
        </div>
      </dl>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-10">
          <section aria-labelledby="attention" className="space-y-3">
            <h2 id="attention" className="text-2xl font-semibold">{t("overview.attention")}</h2>
            {waiting.length === 0 ? (
              <p className="border-2 border-dashed border-ink p-6 text-center">{t("overview.attention.empty")}</p>
            ) : (
              <ul className="ledger">
                {waiting.map((report) => (
                  <ReportRow key={`${report.id}:${report.age_seconds}`} report={report} t={t} href={`/staff/reports/${report.id}`}>
                    {/* The first job is one tap here; closing needs photos, so it stays on the report page. */}
                    <form action={acknowledgeReport} className="px-1 pb-4 sm:px-3">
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
            <Link href="/staff/reports" className="inline-flex min-h-11 items-center font-bold">{t("overview.allReports")}</Link>
          </section>

          <section aria-labelledby="recent" className="space-y-3">
            <h2 id="recent" className="text-2xl font-semibold">{t("overview.recent")}</h2>
            {recent.length === 0 ? (
              <p className="border-2 border-dashed border-ink p-6 text-center">{t("overview.recent.empty")}</p>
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
            <Link href="/staff/audit" className="inline-flex min-h-11 items-center font-bold">{t("overview.fullLog")}</Link>
          </section>
        </div>

        {/* The picture side: where the work is and how the weeks went. The detail is on Analytics. */}
        <div className="space-y-10">
          <section aria-labelledby="trend" className="space-y-3">
            <h2 id="trend" className="text-2xl font-semibold">{t("overview.trend")}</h2>
            <WeeklyChart weeks={weeks} t={t} />
          </section>
          <section aria-labelledby="by-category" className="space-y-3">
            <h2 id="by-category" className="text-2xl font-semibold">{t("overview.byCategory")}</h2>
            {categories.length === 0 ? <p className="text-soft">{t("analytics.empty")}</p> : <CategoryBars rows={categories} t={t} />}
            <Link href="/staff/analytics" className="inline-flex min-h-11 items-center font-bold">{t("overview.moreInsights")}</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
