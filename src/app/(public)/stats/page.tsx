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
        <h1 className="text-3xl font-semibold md:text-5xl">{t("stats.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("stats.lede")}</p>
      </header>

      {rows.length === 0 ? (
        <p>{t("stats.empty")}</p>
      ) : (
        <ul className="ledger">
          {rows.map((row) => {
            const shown = describeDays(row.medianDays);
            const value = shown.unit === "hours" ? t(shown.n === 1 ? "stats.hour" : "stats.hours", { n: shown.n }) : t("stats.days", { n: shown.n });
            return (
              <li key={row.category} className="py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2.5 font-display text-lg font-semibold">
                    <span className="text-cobalt">
                      <CategoryIcon category={row.category} size={22} />
                    </span>
                    {t(`category.${row.category}`)}
                  </span>
                  {/* The number is always written out; the bar only helps the eye. */}
                  <span className="clock-digits whitespace-nowrap text-2xl">{value}</span>
                </div>
                <div className="mt-3 h-2.5 w-full rounded-full bg-cobalt-tint" aria-hidden="true">
                  <div className="h-full rounded-full bg-cobalt" style={{ width: `${(row.medianDays / longest) * 100}%` }} />
                </div>
                <p className="mt-2 text-sm text-soft">
                  {t("stats.col.count")}: {row.count}
                  {/* A median of one or two reports says little, so say so in plain words. */}
                  {row.count < 3 ? <span className="font-bold text-ink"> · {t("stats.few", { n: row.count })}</span> : null}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <p className="max-w-2xl text-soft">{t("stats.note")}</p>
    </div>
  );
}
