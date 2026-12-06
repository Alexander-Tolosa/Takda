// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// Narrows the office audit log by kind, category and date. Pure, so it is tested without a database.
import { z } from "zod";
import { ReportCategory } from "../schemas/report";

export const AUDIT_KINDS = ["filed", "merged", "acknowledged", "fixed", "referred_out", "referred_in"] as const;
export type AuditKind = (typeof AUDIT_KINDS)[number];

export type AuditFilters = { kind?: AuditKind; category?: ReportCategory; from?: string; to?: string };

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const optional = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);

export function parseAuditFilters(params: Record<string, string | undefined>): AuditFilters {
  return {
    kind: optional(z.enum(AUDIT_KINDS)).parse(params.kind),
    category: optional(ReportCategory).parse(params.category),
    from: optional(day).parse(params.from),
    to: optional(day).parse(params.to),
  };
}

type Entry = { kind: AuditKind; category: ReportCategory; created_at: string };

// Dates are Philippine calendar days (UTC+8), because that is the day staff mean.
const MANILA_OFFSET_MS = 8 * 3_600_000;
const dayOf = (iso: string) => new Date(Date.parse(iso) + MANILA_OFFSET_MS).toISOString().slice(0, 10);

export function filterAudit<T extends Entry>(items: readonly T[], filters: AuditFilters): T[] {
  return items.filter((item) => {
    const date = dayOf(item.created_at);
    return (
      (!filters.kind || item.kind === filters.kind) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.from || date >= filters.from) &&
      (!filters.to || date <= filters.to)
    );
  });
}
