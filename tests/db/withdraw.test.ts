import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addBarangay, addStaff, readReport } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let staff: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  staff = await addStaff(db, "barangay", barangay);
});

const state = async (id: string, device: string) =>
  (await queryAs<{ s: string }>(db, "service_role", "select withdraw_state($1, $2) as s", [id, device])).at(0)?.s;
const withdraw = (id: string, device: string) => queryAs(db, "service_role", "select withdraw_report($1, $2)", [id, device]);
const publicIds = async () => (await queryAs<{ id: string }>(db, "anon", "select id from public_reports")).map((r) => r.id);

// Each test uses its own pin, so reports from other tests never merge into this one.
let lat = 10.5;
async function filed(device: string, extra: { duplicateOf?: string } = {}) {
  lat += 0.01;
  const rows = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, before_photo, duplicate_of)
     values ('pothole', extensions.st_geogfromtext('SRID=4326;POINT(122.56 ' || $1::text || ')'), $2, $3, 'b.jpg', $4)
     returning id`,
    [lat, barangay, device, extra.duplicateOf ?? null],
  );
  return rows[0].id;
}

describe("withdrawing a report", () => {
  it("lets the filing phone withdraw a Received report, and hides it everywhere", async () => {
    const id = await filed("phone-a");
    expect(await publicIds()).toContain(id);
    expect(await state(id, "phone-a")).toBe("withdraw_report");
    await withdraw(id, "phone-a");
    expect(await publicIds()).not.toContain(id);
    const board = await queryAs(db, "anon", "select id from public_board where id = $1", [id]);
    expect(board).toHaveLength(0);
    const events = await queryAs(db, "anon", "select kind from public_report_events where report_id = $1", [id]);
    expect(events).toHaveLength(0);
  });

  it("keeps the row and logs a withdrawn event", async () => {
    const id = await filed("phone-b");
    await withdraw(id, "phone-b");
    expect((await readReport(db, id)).withdrawn_at).not.toBeNull();
    const { rows } = await db.query<{ kind: string }>("select kind from report_events where report_id = $1 order by id", [id]);
    expect(rows.map((r) => r.kind)).toEqual(["filed", "withdrawn"]);
  });

  it("refuses another phone", async () => {
    const id = await filed("phone-c");
    expect(await state(id, "someone-else")).toBe("unavailable");
    await expect(withdraw(id, "someone-else")).rejects.toThrow(/not_eligible/);
  });

  it("refuses a report that is acknowledged, or fixed", async () => {
    const id = await filed("phone-d");
    await queryAs(db, "authenticated", "select acknowledge_report($1)", [id], staff);
    expect(await state(id, "phone-d")).toBe("unavailable");
    await expect(withdraw(id, "phone-d")).rejects.toThrow(/not_eligible/);
  });

  it("refuses an original once another phone has confirmed it", async () => {
    const original = await filed("phone-e");
    await filed("phone-f", { duplicateOf: original });
    expect(await state(original, "phone-e")).toBe("unavailable");
  });

  it("ignores the phone's own repeats: they are not confirmations, and go with the original", async () => {
    const original = await filed("phone-m");
    const repeat = await filed("phone-m", { duplicateOf: original });
    const count = async () => (await queryAs<{ c: number }>(db, "anon", "select confirmations as c from public_board where id = $1", [original]))[0].c;
    expect(await count()).toBe(0);
    await filed("phone-n", { duplicateOf: original });
    await filed("phone-n", { duplicateOf: original });
    expect(await count()).toBe(1);
    expect(await state(original, "phone-m")).toBe("unavailable");
    await withdraw(original, "phone-n");
    expect(await state(original, "phone-m")).toBe("withdraw_report");
    await withdraw(original, "phone-m");
    const left = await publicIds();
    expect(left).not.toContain(original);
    expect(left).not.toContain(repeat);
  });

  it("lets a confirming phone take its confirmation back, and the count drops", async () => {
    const original = await filed("phone-g");
    await filed("phone-h", { duplicateOf: original });
    const count = async () => (await queryAs<{ c: number }>(db, "anon", "select confirmations as c from public_board where id = $1", [original]))[0].c;
    expect(await count()).toBe(1);
    expect(await state(original, "phone-h")).toBe("withdraw_confirmation");
    await withdraw(original, "phone-h");
    expect(await count()).toBe(0);
    expect(await publicIds()).toContain(original);
    // Nothing left to withdraw, and the original is still the filer's to withdraw again.
    expect(await state(original, "phone-h")).toBe("unavailable");
    expect(await state(original, "phone-g")).toBe("withdraw_report");
  });

  it("stops staff acting on a withdrawn report", async () => {
    const id = await filed("phone-i");
    await withdraw(id, "phone-i");
    await expect(queryAs(db, "authenticated", "select acknowledge_report($1)", [id], staff)).rejects.toThrow(/not held by you/);
  });

  it("does not merge a new report into a withdrawn one", async () => {
    const id = await filed("phone-j");
    const at = lat;
    await withdraw(id, "phone-j");
    const rows = await queryAs<{ duplicate_of: string | null }>(
      db,
      "service_role",
      `insert into reports (category, location, barangay_id, device_hash, before_photo)
       values ('pothole', extensions.st_geogfromtext('SRID=4326;POINT(122.56 ' || $1::text || ')'), $2, 'phone-k', 'b.jpg')
       returning duplicate_of`,
      [at, barangay],
    );
    expect(rows[0].duplicate_of).toBeNull();
  });

  it("cannot be undone", async () => {
    const id = await filed("phone-l");
    await withdraw(id, "phone-l");
    await expect(db.query("update reports set withdrawn_at = null where id = $1", [id])).rejects.toThrow(/withdrawn report cannot be changed/);
  });

  it("is not open to the public", async () => {
    await expect(queryAs(db, "anon", "select withdraw_report($1, $2)", ["00000000-0000-0000-0000-000000000000", "x"])).rejects.toThrow(/permission denied/);
  });
});
