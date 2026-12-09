import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDatabase, queryAs } from "./harness";
import { addBarangay } from "./fixtures";

let db: PGlite;
let barangay: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
});
afterAll(() => db.close());

// longitude first, as in the app. 0.0001 degrees of latitude is about 11 m.
async function file(options: { device?: string; category?: string; lat?: number; extra?: string } = {}) {
  const { device = randomUUID(), category = "pothole", lat = 10.72 } = options;
  const rows = await queryAs<{ id: string; duplicate_of: string | null }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, note)
     values ($1, extensions.st_geogfromtext('SRID=4326;POINT(122.56 ' || $2::text || ')'), $3, $4, 'test note')
     returning id, duplicate_of`,
    [category, lat, barangay, device],
  );
  return rows[0];
}

it("lets a device file five reports in an hour and refuses the sixth", async () => {
  const device = randomUUID();
  for (let i = 0; i < 5; i++) await file({ device, category: "garbage", lat: 10.9 + i * 0.01 });
  await expect(file({ device, category: "garbage", lat: 11.5 })).rejects.toThrow(/rate_limited/);
});

it("does not count another device's reports", async () => {
  await expect(file({ category: "streetlight", lat: 10.5 })).resolves.toBeDefined();
});

it("merges a report 20 m away into the first one", async () => {
  const first = await file({ category: "drainage", lat: 10.6 });
  const second = await file({ category: "drainage", lat: 10.6 + 0.00018 });
  expect(first.duplicate_of).toBeNull();
  expect(second.duplicate_of).toBe(first.id);
});

it("does not merge a report 50 m away, or one of another category", async () => {
  const first = await file({ category: "water", lat: 10.4 });
  const far = await file({ category: "water", lat: 10.4 + 0.00045 });
  const other = await file({ category: "electrical", lat: 10.4 });
  expect(far.duplicate_of).toBeNull();
  expect(other.duplicate_of).toBeNull();
  expect(first.duplicate_of).toBeNull();
});

it("links later reports to the original, never to another duplicate", async () => {
  const first = await file({ category: "other", lat: 10.3 });
  await file({ category: "other", lat: 10.3 + 0.00018 });
  const third = await file({ category: "other", lat: 10.3 + 0.0001 });
  expect(third.duplicate_of).toBe(first.id);
});

it("does not merge into a fixed report", async () => {
  const closed = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, status, acknowledged_at, fixed_at, before_photo, after_photo, created_at)
     values ('pothole', extensions.st_geogfromtext('SRID=4326;POINT(122.56 10.2)'), $1, $2, 'fixed',
             now() - interval '2 days', now() - interval '1 day', 'b.jpg', 'a.jpg', now() - interval '3 days')
     returning id`,
    [barangay, randomUUID()],
  );
  const fresh = await file({ category: "pothole", lat: 10.2 });
  expect(fresh.duplicate_of).toBeNull();
  expect(closed[0].id).not.toBe(fresh.id);
});

it("records a merged event for a duplicate", async () => {
  const first = await file({ category: "garbage", lat: 10.1 });
  const second = await file({ category: "garbage", lat: 10.1 + 0.00018 });
  const events = await queryAs<{ kind: string }>(
    db,
    "anon",
    "select kind from public_report_events where report_id = $1 order by id",
    [second.id],
  );
  expect(events.map((e) => e.kind)).toEqual(["filed", "merged"]);
  expect(first.id).not.toBe(second.id);
});

it("shows the board with originals only, confirmation counts and no device hash", async () => {
  const first = await file({ category: "electrical", lat: 10.05 });
  await file({ category: "electrical", lat: 10.05 + 0.00018 });
  const rows = await queryAs<Record<string, unknown>>(db, "anon", "select * from public_board where id = $1", [first.id]);
  expect(rows[0]).toMatchObject({ confirmations: 1, duplicate_of: null });
  expect(rows[0]).not.toHaveProperty("device_hash");
  const dupes = await queryAs(db, "anon", "select 1 from public_board where duplicate_of is not null");
  expect(dupes).toHaveLength(0);
});

it("gives category stats only, with no responder or barangay", async () => {
  const rows = await queryAs<Record<string, unknown>>(db, "anon", "select * from public_category_stats limit 1");
  expect(Object.keys(rows[0]).sort()).toEqual(["category", "median_days", "reports"]);
});

it("keeps the base table and the trigger functions out of reach of the public", async () => {
  await expect(queryAs(db, "anon", "select * from reports")).rejects.toThrow(/permission denied/);
  await expect(queryAs(db, "anon", "select public.enforce_rate_limit()")).rejects.toThrow(/permission denied/);
});
