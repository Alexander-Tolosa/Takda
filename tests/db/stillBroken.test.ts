import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addBarangay, addStaff, readReport, storePhoto } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let staff: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  staff = await addStaff(db, "barangay", barangay);
});
afterAll(() => db.close());

// Files with a chosen device so "who filed it" is under the test's control. Each report gets its own
// place, so none merge by accident; duplicateOf links a confirmation on purpose.
// Counted, not random: two random places could fall within 30 m of each other and merge.
let nextLat = 10.5;
async function file(device: string, options: { duplicateOf?: string } = {}) {
  const { duplicateOf = null } = options;
  const lat = (nextLat += 0.01);
  const rows = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, before_photo, duplicate_of)
     values ('pothole', extensions.st_geogfromtext('SRID=4326;POINT(122.56 ' || $1::text || ')'), $2, $3, 'before.jpg', $4)
     returning id`,
    [lat, barangay, device, duplicateOf],
  );
  return rows[0].id;
}

const fix = async (id: string) => {
  await queryAs(db, "authenticated", "select acknowledge_report($1)", [id], staff);
  await queryAs(db, "authenticated", "select close_report($1, $2, null)", [id, await storePhoto(db)], staff);
};
const state = async (id: string, device: string) =>
  (await queryAs<{ s: string }>(db, "service_role", "select fix_flag_state($1, $2) as s", [id, device]))[0].s;
const flag = (id: string, device: string) => queryAs(db, "service_role", "select flag_still_broken($1, $2)", [id, device]);
const count = async (id: string) =>
  (await queryAs<{ flags: number }>(db, "anon", "select flags from public_still_broken where report_id = $1", [id]))[0]?.flags ?? 0;

describe("who may say a fix did not hold", () => {
  it("lets the device that filed a fixed report flag it, once", async () => {
    const device = randomUUID();
    const id = await file(device);
    await fix(id);
    expect(await state(id, device)).toBe("can_flag");
    await flag(id, device);
    await flag(id, device);
    expect(await state(id, device)).toBe("flagged");
    expect(await count(id)).toBe(1);
  });

  it("lets a device whose report merged into it flag it too", async () => {
    const owner = randomUUID();
    const neighbour = randomUUID();
    const original = await file(owner);
    await file(neighbour, { duplicateOf: original });
    await fix(original);
    expect(await state(original, neighbour)).toBe("can_flag");
    await flag(original, neighbour);
    expect(await count(original)).toBe(1);
  });

  it("refuses a device that never took part", async () => {
    const id = await file(randomUUID());
    await fix(id);
    expect(await state(id, randomUUID())).toBe("unavailable");
    await expect(flag(id, randomUUID())).rejects.toThrow(/not_eligible/);
  });

  it("refuses a report that is not fixed yet", async () => {
    const device = randomUUID();
    const id = await file(device);
    expect(await state(id, device)).toBe("unavailable");
    await expect(flag(id, device)).rejects.toThrow(/not_eligible/);
  });

  it("refuses a merged report: only the original takes flags", async () => {
    const device = randomUUID();
    const original = await file(randomUUID());
    const merged = await file(device, { duplicateOf: original });
    await fix(original);
    expect(await state(merged, device)).toBe("unavailable");
  });
});

describe("a flag changes nothing but the count", () => {
  it("leaves status, fixed_at and the history alone", async () => {
    const device = randomUUID();
    const id = await file(device);
    await fix(id);
    const before = await readReport(db, id);
    const eventsBefore = (await db.query("select id from report_events where report_id = $1", [id])).rows.length;
    await flag(id, device);
    const after = await readReport(db, id);
    expect(after.status).toBe("fixed");
    expect(after.fixed_at).toEqual(before.fixed_at);
    expect((await db.query("select id from report_events where report_id = $1", [id])).rows.length).toBe(eventsBefore);
  });
});

describe("access", () => {
  it("shows the public a count and never a hash", async () => {
    const device = randomUUID();
    const id = await file(device);
    await fix(id);
    await flag(id, device);
    const rows = await queryAs<Record<string, unknown>>(db, "anon", "select * from public_still_broken where report_id = $1", [id]);
    expect(Object.keys(rows[0]).sort()).toEqual(["flags", "report_id"]);
  });

  it("keeps the table and the functions away from the public and from signed-in staff", async () => {
    await expect(queryAs(db, "anon", "select * from fix_flags")).rejects.toThrow();
    await expect(queryAs(db, "authenticated", "select * from fix_flags", [], staff)).rejects.toThrow();
    await expect(queryAs(db, "anon", "select flag_still_broken($1, 'x')", [randomUUID()])).rejects.toThrow();
    await expect(queryAs(db, "authenticated", "select fix_flag_state($1, 'x')", [randomUUID()], staff)).rejects.toThrow();
  });
});
