import { describe, expect, it } from "vitest";
import { filterAudit, parseAuditFilters } from "./auditFilter";

const items = [
  { id: 1, kind: "filed", category: "pothole", created_at: "2026-12-01T10:00:00Z" },
  { id: 2, kind: "acknowledged", category: "pothole", created_at: "2026-12-02T10:00:00Z" },
  // 17:00 UTC on Dec 3 is already Dec 4 in the Philippines.
  { id: 3, kind: "fixed", category: "garbage", created_at: "2026-12-03T17:00:00Z" },
] as const;
const ids = (rows: readonly { id: number }[]) => rows.map((r) => r.id);

describe("filterAudit", () => {
  it("filters by kind and category", () => {
    expect(ids(filterAudit(items, { kind: "filed" }))).toEqual([1]);
    expect(ids(filterAudit(items, { category: "garbage" }))).toEqual([3]);
  });

  it("uses Philippine calendar days for the date range", () => {
    expect(ids(filterAudit(items, { from: "2026-12-04" }))).toEqual([3]);
    expect(ids(filterAudit(items, { to: "2026-12-03" }))).toEqual([1, 2]);
  });
});

describe("parseAuditFilters", () => {
  it("ignores unknown kinds and badly formed dates", () => {
    expect(parseAuditFilters({ kind: "deleted", from: "yesterday", to: "2026-12-05" })).toEqual({
      kind: undefined,
      category: undefined,
      from: undefined,
      to: "2026-12-05",
    });
  });
});
