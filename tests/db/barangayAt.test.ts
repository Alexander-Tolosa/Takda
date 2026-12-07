import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { addStaff, readReport } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db.close());

const barangay = async (name: string) => {
  const { rows } = await db.query<{ id: string; lat: number; lng: number }>("select id, lat, lng from barangays where name = $1", [name]);
  return rows[0];
};

// Files the way the app does: no barangay, only the pin. Longitude comes first.
const file = async (lat: number, lng: number) => {
  const rows = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, device_hash, before_photo)
     values ('pothole', extensions.st_setsrid(extensions.st_makepoint($1, $2), 4326), $3, 'before.jpg') returning id`,
    [lng, lat, randomUUID()],
  );
  return rows[0].id;
};

it("loads every barangay of Iloilo City with a boundary and a centre", async () => {
  const { rows } = await db.query<{ n: number }>(
    "select count(*)::int as n from barangays where boundary is not null and lat is not null and psgc is not null",
  );
  expect(rows[0].n).toBe(180);
});

it("carries the district of every barangay", async () => {
  const { rows } = await db.query<{ district: string; n: number }>(
    "select district, count(*)::int as n from barangays group by district order by district",
  );
  expect(Object.fromEntries(rows.map((r) => [r.district, r.n]))).toEqual({
    Arevalo: 13, "City Proper": 45, Jaro: 42, "La Paz": 25, Lapuz: 12, Mandurriao: 18, Molo: 25,
  });
});

it("finds each barangay from its own centre", async () => {
  const { rows } = await db.query<{ name: string }>(
    "select name from barangays where public.barangay_at(lat, lng) is distinct from id",
  );
  expect(rows).toEqual([]);
});

it("gives a report the barangay its pin is in", async () => {
  const calumpang = await barangay("Calumpang");
  const id = await file(calumpang.lat, calumpang.lng);
  expect((await readReport(db, id)).barangay_id).toBe(calumpang.id);
});

it("lets only that barangay's staff handle it", async () => {
  const calumpang = await barangay("Calumpang");
  const bakhaw = await barangay("Bakhaw");
  const id = await file(calumpang.lat + 0.0004, calumpang.lng);
  const act = (userId: string) => queryAs(db, "authenticated", "select acknowledge_report($1)", [id], userId);

  await expect(act(await addStaff(db, "barangay", bakhaw.id))).rejects.toThrow(/not held by you/);
  await expect(act(await addStaff(db, "barangay", calumpang.id))).resolves.toBeDefined();
});

it("refuses a pin outside the city", async () => {
  await expect(file(10.79, 122.46)).rejects.toThrow(/outside_city/);
});

it("lets the public ask which barangay a pin is in", async () => {
  const calumpang = await barangay("Calumpang");
  const rows = await queryAs<{ id: string }>(db, "anon", "select public.barangay_at($1, $2) as id", [calumpang.lat, calumpang.lng]);
  expect(rows[0].id).toBe(calumpang.id);
});
