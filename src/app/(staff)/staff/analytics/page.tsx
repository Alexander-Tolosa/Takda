// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { Metadata } from "next";
import { CategoryIcon } from "@/components/CategoryIcon";
import { WeeklyChart } from "@/components/WeeklyChart";
import { requireStaff } from "@/lib/auth/staff";
import { officeCategoryStats, officeWeekly } from "@/lib/data/officeStats";
import { getT } from "@/lib/i18n/server";
import { describeDays } from "@/lib/rules/stats";
import { dictionary } from "@/lib/i18n/dictionary";

export const metadata: Metadata = { title: dictionary["analytics.title"] };

// The office's own numbers, all calculated in SQL. Categories and weeks only: never a comparison
// with another office, barangay or company (CLAUDE.md rule 11).
export default async function StaffAnalyticsPage() {
  await requireStaff();
  const { t } = await getT();
  const [rows, weeks] = await Promise.all([officeCategoryStats(), officeWeekly()]);
  const longest = Math.max(1, ...rows.map((row) => row.medianDays));

  return (
    <div className="space-y-8">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("analytics.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("analytics.lede")}</p>
      </header>

      {rows.length === 0 ? (
        <p className="panel p-8 text-center text-lg">{t("analytics.empty")}</p>
      ) : (
        <>
          <section aria-labelledby="by-category" className="panel space-y-3 p-3 sm:p-5">
            <h2 id="by-category" className="text-2xl">{t("analytics.byCategory")}</h2>
            {/* Four columns must fit a 320 px phone, so small screens get tighter text and no icons. */}
            <table className="w-full border-collapse text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b-2 border-ink">
                  <th scope="col" className="py-2 pr-2 sm:pr-3">{t("stats.col.category")}</th>
                  <th scope="col" className="py-2 pr-2 sm:pr-3 text-right">{t("analytics.col.open")}</th>
                  <th scope="col" className="py-2 pr-2 sm:pr-3 text-right">{t("analytics.col.fixed")}</th>
                  <th scope="col" className="py-2">{t("analytics.col.median")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const shown = describeDays(row.medianDays);
                  return (
                    <tr key={row.category} className="border-b border-line align-middle">
                      <th scope="row" className="py-3 pr-2 sm:pr-3 font-bold">
                        <span className="flex items-center gap-2">
                          <span className="hidden sm:contents">
                            <CategoryIcon category={row.category} />
                          </span>
                          {t(`category.${row.category}`)}
                        </span>
                      </th>
                      <td className="clock-digits py-3 pr-2 sm:pr-3 text-right text-base sm:text-xl">{row.open}</td>
                      <td className="clock-digits py-3 pr-2 sm:pr-3 text-right text-base sm:text-xl">{row.fixed}</td>
                      <td className="py-3">
                        <div className="flex flex-col gap-1 sm:flex-row-reverse sm:items-center sm:gap-3">
                          {/* The number is always written out; the bar only helps the eye. */}
                          <span className="clock-digits whitespace-nowrap text-base sm:w-28 sm:text-xl">
                            {shown.unit === "hours" ? t(shown.n === 1 ? "stats.hour" : "stats.hours", { n: shown.n }) : t("stats.days", { n: shown.n })}
                          </span>
                          <div className="h-3 w-full bg-acknowledged-tint sm:flex-1" aria-hidden="true">
                            <div className="h-full bg-acknowledged" style={{ width: `${(row.medianDays / longest) * 100}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="weekly" className="panel space-y-3 p-5">
            <h2 id="weekly" className="text-2xl">{t("analytics.weekly")}</h2>
            <WeeklyChart weeks={weeks} t={t} />
          </section>
        </>
      )}

      <p className="panel max-w-2xl px-3 py-2">{t("analytics.note")}</p>
    </div>
  );
}
