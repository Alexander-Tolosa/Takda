import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, it } from "vitest";
import { PublicReport, PublicReportEvent } from "../../src/lib/schemas/report";
import { addBarangay } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
});

// Seed data inserts past times directly; the app never sends created_at.
async function insertReport(columns: string, values: string): Promise<string> {
  const rows = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, ${columns})
     values ('pothole', extensions.st_geogfromtext('SRID=4326;POINT(122.56 10.72)'), $1, gen_random_uuid()::text, ${values})
     returning id`,
    [barangay],
  );
  return rows[0].id;
}

// row_to_json gives the same shape the Supabase API returns.
async function publicRow(id: string) {
  const rows = await queryAs<{ row: unknown }>(
    db,
    "anon",
    "select row_to_json(r) as row from public_reports r where id = $1",
    [id],
  );
  return PublicReport.parse(rows[0].row);
}

it("counts an open report's age from the filing time to now", async () => {
  const id = await insertReport("created_at", "now() - interval '2 days'");
  const { age_seconds } = await publicRow(id);
  expect(age_seconds).toBeGreaterThanOrEqual(172_800);
  expect(age_seconds).toBeLessThan(172_860);
});

it("stops the clock at the fixed time", async () => {
  const id = await insertReport(
    "created_at, status, acknowledged_at, fixed_at, before_photo, after_photo",
    "now() - interval '10 days', 'fixed', now() - interval '9 days', now() - interval '7 days', 'b.jpg', 'a.jpg'",
  );
  expect((await publicRow(id)).age_seconds).toBe(3 * 86_400);
});

it("gives the pin back as latitude and longitude", async () => {
  const id = await insertReport("created_at", "now()");
  expect(await publicRow(id)).toMatchObject({ lat: 10.72, lng: 122.56 });
});

it.each([
  ["status without its timestamp", "status", "'acknowledged'"],
  ["timestamp without its status", "acknowledged_at", "now()"],
  [
    "fixed time before the filing time",
    "created_at, status, acknowledged_at, fixed_at, before_photo, after_photo",
    "now(), 'fixed', now(), now() - interval '1 day', 'b.jpg', 'a.jpg'",
  ],
])("rejects a %s", async (_, columns, values) => {
  await expect(insertReport(columns, values)).rejects.toThrow(/check constraint/);
});

it("returns event history in the shape the app expects", async () => {
  const id = await insertReport("created_at", "now()");
  const rows = await queryAs<{ row: unknown }>(
    db,
    "anon",
    "select row_to_json(e) as row from public_report_events e where report_id = $1",
    [id],
  );
  expect(rows.map((r) => PublicReportEvent.parse(r.row).kind)).toEqual(["filed", "merged"]); // every fixture shares one spot and category, so this one merges into an earlier report
});
