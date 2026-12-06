// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// How an office narrows its own list. Pure, so it is tested without a database. The filters only
// decide what is listed: what an office may change is still decided by the database functions.
import { z } from "zod";
import { ReportCategory, ReportStatus, type BoardReport } from "../schemas/report";

export type ReportFilters = {
  status?: ReportStatus;
  category?: ReportCategory;
  barangayId?: string;
  q?: string;
  newestFirst: boolean;
};

const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);

// Anything in the address that is not a known value is ignored, never trusted.
export function parseReportFilters(params: Record<string, string | undefined>): ReportFilters {
  const text = z.string().trim().max(80).transform((value) => (value === "" ? undefined : value));
  return {
    status: optional(ReportStatus).parse(params.status),
    category: optional(ReportCategory).parse(params.category),
    barangayId: optional(z.uuid()).parse(params.barangay),
    q: optional(text).parse(params.q),
    newestFirst: params.sort === "newest",
  };
}

export function filterReports(reports: readonly BoardReport[], filters: ReportFilters): BoardReport[] {
  const needle = filters.q?.toLowerCase();
  const kept = reports.filter(
    (report) =>
      (!filters.status || report.status === filters.status) &&
      (!filters.category || report.category === filters.category) &&
      (!filters.barangayId || report.barangay_id === filters.barangayId) &&
      // The note is the resident's own text: it is only compared, never rendered here.
      (!needle || (report.note ?? "").toLowerCase().includes(needle) || report.barangay_name.toLowerCase().includes(needle)),
  );
  // Longest waiting first is the default order the office already works in.
  return kept.sort((a, b) => (filters.newestFirst ? a.age_seconds - b.age_seconds : b.age_seconds - a.age_seconds));
}
