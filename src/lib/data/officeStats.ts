// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// The office's own numbers. Every figure is calculated in SQL (office_category_stats and
// office_weekly) as the signed-in account, so an office can only ever see what it holds, and no
// row names another office (CLAUDE.md rule 11).
import { z } from "zod";
import { ReportCategory } from "../schemas/report";
import { createSessionClient } from "../supabase/server";

const CategoryRow = z.object({
  category: ReportCategory,
  open_count: z.number().int(),
  fixed_count: z.number().int(),
  median_days: z.coerce.number(),
});
export type OfficeCategoryStat = { category: ReportCategory; open: number; fixed: number; medianDays: number };

const WeekRow = z.object({ week_start: z.string(), filed: z.number().int(), closed: z.number().int() });
export type OfficeWeek = { weekStart: string; filed: number; closed: number };

export async function officeCategoryStats(): Promise<OfficeCategoryStat[]> {
  const { data, error } = await (await createSessionClient()).rpc("office_category_stats");
  if (error) throw new Error(`Could not read the office stats: ${error.message}`);
  const rows = z.array(CategoryRow).parse(data ?? []);
  // A fixed order, so the table never reads as a ranking.
  return ReportCategory.options.flatMap((category) => {
    const row = rows.find((r) => r.category === category);
    return row ? [{ category, open: row.open_count, fixed: row.fixed_count, medianDays: row.median_days }] : [];
  });
}

export async function officeWeekly(): Promise<OfficeWeek[]> {
  const { data, error } = await (await createSessionClient()).rpc("office_weekly");
  if (error) throw new Error(`Could not read the weekly counts: ${error.message}`);
  return z.array(WeekRow).parse(data ?? []).map((row) => ({ weekStart: row.week_start, filed: row.filed, closed: row.closed }));
}
