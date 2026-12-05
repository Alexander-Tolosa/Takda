import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { addBarangay, addStaff, fileReport } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let calumpang: string;
let bakhaw: string;
let barangayStaff: string;
let cityStaff: string;

beforeAll(async () => {
  db = await createDatabase();
  calumpang = await addBarangay(db);
  bakhaw = await addBarangay(db);
  barangayStaff = await addStaff(db, "barangay", calumpang);
  cityStaff = await addStaff(db, "city_office");
  await fileReport(db, calumpang, { category: "pothole" });
  await fileReport(db, calumpang, { category: "pothole" });
  await fileReport(db, bakhaw, { category: "pothole" });
  await fileReport(db, calumpang, { category: "electrical" });
});
afterAll(() => db.close());

const stats = (user: string) =>
  queryAs<{ category: string; open_count: number; fixed_count: number }>(db, "authenticated", "select * from office_category_stats()", [], user);

// The second Calumpang pothole is on the same spot, so the database merges it into the first.
it("counts only the caller's barangay, the categories it holds, and not merged confirmations", async () => {
  const rows = await stats(barangayStaff);
  expect(rows.map((r) => [r.category, r.open_count])).toEqual([["pothole", 1]]);
});

it("returns nothing to a city office that holds nothing yet", async () => {
  expect(await stats(cityStaff)).toEqual([]);
});

it("returns nothing for a caller with no staff profile", async () => {
  expect(await stats("00000000-0000-0000-0000-000000000000")).toEqual([]);
});

it("refuses anonymous callers", async () => {
  await expect(queryAs(db, "anon", "select * from office_category_stats()")).rejects.toThrow(/permission denied/);
  await expect(queryAs(db, "anon", "select * from office_weekly()")).rejects.toThrow(/permission denied/);
});

it("gives eight weeks of filed and closed counts", async () => {
  const rows = await queryAs<{ filed: number; closed: number }>(db, "authenticated", "select * from office_weekly()", [], barangayStaff);
  expect(rows).toHaveLength(8);
  expect(rows.reduce((sum, r) => sum + r.filed, 0)).toBe(1);
  expect(rows.reduce((sum, r) => sum + r.closed, 0)).toBe(0);
});
