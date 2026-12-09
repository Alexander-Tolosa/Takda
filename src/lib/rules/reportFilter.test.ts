import { describe, expect, it } from "vitest";
import type { BoardReport } from "../schemas/report";
import { filterReports, parseReportFilters } from "./reportFilter";

const base = {
  id: "00000000-0000-4000-8000-000000000001",
  category: "pothole",
  note: null,
  lat: 10.7,
  lng: 122.5,
  barangay_id: "00000000-0000-4000-8000-0000000000b1",
  responder: "barangay",
  status: "received",
  created_at: "2026-12-01T00:00:00Z",
  acknowledged_at: null,
  fixed_at: null,
  duplicate_of: null,
  far_from_pin: false,
  photo_in_app: true,
  photo_distance_m: 10,
  photo_reused: false,
  age_seconds: 100,
  barangay_name: "Calumpang",
  confirmations: 0,
} as unknown as BoardReport;

const make = (over: Partial<BoardReport>): BoardReport => ({ ...base, ...over });
const ids = (rows: BoardReport[]) => rows.map((r) => r.id);

const a = make({ id: "a", age_seconds: 300, category: "pothole" });
const b = make({ id: "b", age_seconds: 100, category: "garbage", status: "acknowledged", note: "Bags near the Market" });
const c = make({ id: "c", age_seconds: 200, category: "pothole", barangay_name: "Bakhaw" });
const none = parseReportFilters({});

describe("filterReports", () => {
  it("puts the longest wait first by default and the newest first on request", () => {
    expect(ids(filterReports([b, a, c], none))).toEqual(["a", "c", "b"]);
    expect(ids(filterReports([b, a, c], { ...none, newestFirst: true }))).toEqual(["b", "c", "a"]);
  });

  it("filters by status and category together", () => {
    expect(ids(filterReports([a, b, c], { ...none, status: "received", category: "pothole" }))).toEqual(["a", "c"]);
  });

  it("searches the note and the barangay name without caring about case", () => {
    expect(ids(filterReports([a, b, c], { ...none, q: "market" }))).toEqual(["b"]);
    expect(ids(filterReports([a, b, c], { ...none, q: "BAKHAW" }))).toEqual(["c"]);
  });
});

describe("parseReportFilters", () => {
  it("ignores values it does not know", () => {
    const parsed = parseReportFilters({ status: "deleted", category: "ufo", barangay: "not-a-uuid", q: "   ", sort: "x" });
    expect(parsed).toEqual({ status: undefined, category: undefined, barangayId: undefined, q: undefined, newestFirst: false });
  });

  it("keeps known values", () => {
    const parsed = parseReportFilters({ status: "fixed", category: "water", q: " pipe ", sort: "newest" });
    expect(parsed).toMatchObject({ status: "fixed", category: "water", q: "pipe", newestFirst: true });
  });
});
