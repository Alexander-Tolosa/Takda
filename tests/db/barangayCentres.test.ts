import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
beforeAll(async () => {
  db = await createDatabase();
});
afterAll(() => db.close());

const add = (name: string, lat: number | null, lng: number | null) =>
  queryAs(db, "service_role", "insert into barangays (name, lat, lng) values ($1, $2, $3)", [name, lat, lng]);

it("keeps a barangay with no centre yet", async () => {
  await expect(add("No centre", null, null)).resolves.toBeDefined();
});

it("stores a centre as a pair", async () => {
  await expect(add("With centre", 10.7, 122.55)).resolves.toBeDefined();
});

it("refuses a latitude without a longitude", async () => {
  await expect(add("Half a centre", 10.7, null)).rejects.toThrow(/barangay_centre_is_a_pair/);
});

it("refuses a latitude outside the globe", async () => {
  await expect(add("Off the map", 91, 122)).rejects.toThrow();
});
