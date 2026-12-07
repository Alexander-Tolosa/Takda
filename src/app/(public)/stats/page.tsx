// FEATURE: stats | OWNER: Nizon | STATUS: built (demo data)
import { CategoryIcon } from "@/components/CategoryIcon";
import { Readout } from "@/components/Readout";
import { getDemoStore } from "@/lib/demo/store";
import { getT } from "@/lib/i18n/server";
import { describeDays } from "@/lib/rules/stats";

// Neutral by design (CLAUDE.md rule 11): categories only, a fixed order, one reading per row.
// Never sorted by "worst", never by barangay, office or company, and no bars that set rows against each other.
export default async function StatsPage() {
  const { t } = await getT();
  const rows = getDemoStore().stats();

  return (
    <div className="space-y-6">
      <header className="max-w-2xl">
        <h1 className="text-(length:--text-h1)">{t("stats.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("stats.lede")}</p>
      </header>

      {rows.length === 0 ? (
        <p className="panel p-6">{t("stats.empty")}</p>
      ) : (
        <ul className="ledger">
          {rows.map((row) => {
            const shown = describeDays(row.medianDays);
            const unit = t(`stats.unit.${shown.unit === "hours" ? (shown.n === 1 ? "hour" : "hours") : shown.n === 1 ? "day" : "days"}`);
            const written = shown.unit === "hours" ? t(shown.n === 1 ? "stats.hour" : "stats.hours", { n: shown.n }) : t("stats.days", { n: shown.n });
            return (
              <li key={row.category} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:px-3">
                <span className="flex min-w-0 items-center gap-2.5 font-display text-xl font-bold uppercase tracking-[0.04em]">
                  <CategoryIcon category={row.category} size={22} />
                  {t(`category.${row.category}`)}
                </span>
                {/* A reading, not a running clock: wheels that show the figure and never turn. */}
                <span className="stats-reading">
                  <Readout groups={[{ value: shown.n, digits: 2, unit }]} spoken={written} />
                </span>
                <p className="col-span-2 text-sm text-soft">
                  {t("stats.col.count")}: <span className="clock-digits">{row.count}</span>
                  {/* A median of one or two reports says little, so say so in plain words. */}
                  {row.count < 3 ? <span className="font-bold text-bakelite"> · {t("stats.few", { n: row.count })}</span> : null}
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
