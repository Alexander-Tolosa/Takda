// FEATURE: stats | OWNER: Nizon | STATUS: built
// The median is calculated in SQL (public_category_stats), never in the app (CLAUDE.md, AI rules
// and rule 11). The view has no barangay, office or company column, so nothing here can rank them.
import { z } from "zod";
import { CategoryStat, ReportCategory } from "../schemas/report";
import { createPublicClient } from "../supabase/server";

export type CategoryMedian = { category: ReportCategory; medianDays: number; count: number };

export async function categoryStats(): Promise<CategoryMedian[]> {
  const { data, error } = await createPublicClient().from("public_category_stats").select("*");
  if (error) throw new Error(`Could not read the stats: ${error.message}`);
  const rows = z.array(CategoryStat).parse(data ?? []);
  // A fixed order, so the table never reads as a ranking.
  return ReportCategory.options.flatMap((category) => {
    const row = rows.find((r) => r.category === category);
    return row ? [{ category, medianDays: row.median_days, count: row.reports }] : [];
  });
}
