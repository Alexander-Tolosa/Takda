import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addBarangay, addStaff, fileReport } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let report: string;
let staff: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  report = await fileReport(db, barangay);
  staff = await addStaff(db, "barangay", barangay);
});

describe.each(["anon", "authenticated"] as const)("%s", (role) => {
  it.each([
    "select * from reports",
    "delete from reports",
    "update reports set status = 'acknowledged'",
    "update reports set created_at = now() - interval '1 year'",
    "insert into reports (category) values ('pothole')",
    "update public_reports set note = 'changed'",
    "delete from public_reports",
    "insert into public_reports (id, category) values (gen_random_uuid(), 'pothole')",
    "select * from report_events",
    "update public_report_events set public_note = 'changed'",
    "insert into barangays (name) values ('Fake')",
    "insert into profiles (id, responder) values (gen_random_uuid(), 'city_office')",
    "update profiles set responder = 'city_office'",
  ])("is refused: %s", async (sql) => {
    await expect(queryAs(db, role, sql, [], staff)).rejects.toThrow(/permission denied/);
  });

  it("reads reports through the public view, without the device hash", async () => {
    const rows = await queryAs<Record<string, unknown>>(db, role, "select * from public_reports");
    expect(rows.map((row) => row.id)).toContain(report);
    expect(Object.keys(rows[0])).not.toContain("device_hash");
  });

  it("reads the public event history, without staff ids", async () => {
    const rows = await queryAs<Record<string, unknown>>(db, role, "select * from public_report_events");
    expect(rows[0].kind).toBe("filed");
    expect(Object.keys(rows[0])).not.toContain("actor_id");
  });

  it("reads barangay names", async () => {
    expect(await queryAs(db, role, "select name from barangays")).not.toHaveLength(0);
  });
});

it("anon cannot call any staff action", async () => {
  for (const sql of [
    "select acknowledge_report($1)",
    "select close_report($1, 'after.jpg')",
    "select refer_report($1, 'city_office', 'note')",
  ]) {
    await expect(queryAs(db, "anon", sql, [report])).rejects.toThrow(/permission denied/);
  }
});

it("staff see only their own profile", async () => {
  await addStaff(db, "city_office");
  const rows = await queryAs<{ id: string }>(db, "authenticated", "select id from profiles", [], staff);
  expect(rows).toEqual([{ id: staff }]);
});

it("has row level security on every table it creates", async () => {
  const { rows } = await db.query(
    `select relname from pg_class
     where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`,
  );
  expect(rows).toEqual([]);
});

it("requires a barangay exactly when the staff member is barangay staff", async () => {
  await expect(addStaff(db, "barangay")).rejects.toThrow(/check constraint/);
  await expect(addStaff(db, "water_utility", barangay)).rejects.toThrow(/check constraint/);
});

describe("events are append-only", () => {
  it.each(["update report_events set public_note = 'x'", "delete from report_events", "truncate report_events"])(
    "even for the server and the database owner: %s",
    async (sql) => {
      await expect(queryAs(db, "service_role", sql)).rejects.toThrow(/append-only|permission denied/);
      await expect(db.exec(sql)).rejects.toThrow(/append-only/);
    },
  );
});
