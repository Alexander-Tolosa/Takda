// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { OfficeCategoryStat } from "@/lib/data/officeStats";
import type { T } from "@/lib/i18n/server";
import { CategoryIcon } from "./CategoryIcon";

// Open reports by category, in the fixed category order (never sorted by size, so it is not a
// ranking). The number is always written; the bar only helps the eye.
export function CategoryBars({ rows, t }: { rows: OfficeCategoryStat[]; t: T }) {
  const most = Math.max(1, ...rows.map((row) => row.open));
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.category} className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-bold">
              <CategoryIcon category={row.category} />
              {t(`category.${row.category}`)}
            </span>
            <span className="clock-digits text-xl">{row.open}</span>
          </div>
          <div className="h-3 bg-acknowledged-tint" aria-hidden="true">
            <div className="h-full bg-acknowledged" style={{ width: `${(row.open / most) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
