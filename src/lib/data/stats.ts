// FEATURE: stats | OWNER: Nizon | STATUS: skeleton
// The median is calculated in SQL (percentile_cont), which needs a new migration.
import { notImplemented } from "../notImplemented";
import type { ReportCategory } from "../schemas/report";

export const medianDaysOpenByCategory: () => Promise<{ category: ReportCategory; medianDays: number }[]> =
  async () => notImplemented("stats");
