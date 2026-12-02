// FEATURE: stats | OWNER: Nizon | STATUS: built (demo data)
import { CategoryIcon } from "@/components/CategoryIcon";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";
import { describeDays } from "@/lib/rules/stats";

// Neutral by design (CLAUDE.md rule 11): categories only, one calm colour, a fixed order.
// Never sorted by "worst", never by barangay, office or company.
export default async function StatsPage() {
  const { t } = await getT();
  const rows = getDemoStore().stats();
  const longest = Math.max(1, ...rows.map((row) => row.medianDays));

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold md:text-5xl">{t("stats.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("stats.lede")}</p>
      </header>

      {rows.length === 0 ? (
        <p>{t("stats.empty")}</p>
      ) : (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-3">{t("stats.col.category")}</th>
              <th scope="col" className="py-2 pr-3">{t("stats.col.median")}</th>
              <th scope="col" className="py-2 text-right">{t("stats.col.count")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.category} className="border-b border-rule align-middle">
                <th scope="row" className="py-3 pr-3 font-bold">
                  <span className="flex items-center gap-2">
                    <CategoryIcon category={row.category} />
                    {t(`category.${row.category}`)}
                  </span>
                </th>
                <td className="py-3 pr-3">
                  {/* The number is always written out; the bar only helps the eye. On a phone it sits under the number. */}
                  <div className="flex flex-col gap-1 sm:flex-row-reverse sm:items-center sm:gap-3">
                    <span className="clock-digits whitespace-nowrap text-xl sm:w-28">{(() => {
                        const shown = describeDays(row.medianDays);
                        return shown.unit === "hours" ? t(shown.n === 1 ? "stats.hour" : "stats.hours", { n: shown.n }) : t("stats.days", { n: shown.n });
                      })()}</span>
                    <div className="h-3 w-full bg-cobalt-tint sm:flex-1" aria-hidden="true">
                      <div className="h-full bg-cobalt" style={{ width: `${(row.medianDays / longest) * 100}%` }} />
                    </div>
                  </div>
                </td>
                <td className="py-3 text-right">
                  {row.count}
                  {/* A median of one or two reports says little, so say so in plain words. */}
                  {row.count < 3 ? <span className="block text-xs text-soft">{t("stats.few", { n: row.count })}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="max-w-2xl border-2 border-ink bg-paper px-3 py-2">{t("stats.note")}</p>
    </div>
  );
}
