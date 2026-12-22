import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addBarangay, addStaff, fileReport, readReport, storePhoto } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let otherBarangay: string;
let staff: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  otherBarangay = await addBarangay(db);
  staff = await addStaff(db, "barangay", barangay);
});

const act = (userId: string, sql: string, params: unknown[]) => queryAs(db, "authenticated", sql, params, userId);
const acknowledge = (id: string, userId = staff) => act(userId, "select acknowledge_report($1)", [id]);
// Without an after photo named, a new one is stored first, as the app does.
const close = async (id: string, after?: string | null, before: string | null = null, userId = staff) =>
  act(userId, "select close_report($1, $2, $3)", [id, after === undefined ? await storePhoto(db) : after, before]);
const refer = (id: string, to: string, note: string | null, userId = staff) =>
  act(userId, "select refer_report($1, $2, $3)", [id, to, note]);
const events = async (id: string) =>
  (await db.query<Record<string, unknown>>("select * from report_events where report_id = $1 order by id", [id])).rows;
const serverUpdate = (id: string, set: string) =>
  queryAs(db, "service_role", `update reports set ${set} where id = $1`, [id]);

describe("filing", () => {
  it("starts as received and logs a filed event", async () => {
    const id = await fileReport(db, barangay);
    expect(await readReport(db, id)).toMatchObject({ status: "received", acknowledged_at: null, fixed_at: null });
    expect((await events(id)).map((event) => event.kind)).toEqual(["filed"]);
  });

  it("logs a merged event for a duplicate", async () => {
    const first = await fileReport(db, barangay);
    const second = await fileReport(db, barangay, { duplicateOf: first });
    expect((await events(second)).map((event) => event.kind)).toEqual(["filed", "merged"]);
  });
});

describe("acknowledge", () => {
  it("moves received to acknowledged, stamped by the server, and records who did it", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    const row = await readReport(db, id);
    expect(row.status).toBe("acknowledged");
    expect(row.acknowledged_at).toBeInstanceOf(Date);
    expect((await events(id)).at(-1)).toMatchObject({ kind: "acknowledged", actor_id: staff });
  });

  it("cannot happen twice", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await expect(acknowledge(id)).rejects.toThrow(/cannot move/);
  });

  it("is refused for staff of another barangay, another responder, or no profile", async () => {
    const id = await fileReport(db, barangay);
    const neighbour = await addStaff(db, "barangay", otherBarangay);
    const water = await addStaff(db, "water_utility");
    for (const user of [neighbour, water, crypto.randomUUID()]) {
      await expect(acknowledge(id, user)).rejects.toThrow(/not held by you/);
    }
    expect((await readReport(db, id)).status).toBe("received");
  });
});

describe("close", () => {
  it("moves acknowledged to fixed with both photos", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    const after = await storePhoto(db);
    await close(id, after);
    expect(await readReport(db, id)).toMatchObject({ status: "fixed", before_photo: "before.jpg", after_photo: after });
    expect((await events(id)).at(-1)).toMatchObject({ kind: "fixed", actor_id: staff });
  });

  it("cannot skip acknowledged", async () => {
    const id = await fileReport(db, barangay);
    await expect(close(id)).rejects.toThrow(/cannot move/);
  });

  it.each([null, ""])("needs an after photo, not %j", async (after) => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await expect(close(id, after)).rejects.toThrow(/check constraint/);
  });

  it("needs a before photo, which staff may supply if the report has none", async () => {
    const id = await fileReport(db, barangay, { beforePhoto: null });
    await acknowledge(id);
    await expect(close(id)).rejects.toThrow(/fixed_needs_photos/);
    const before = await storePhoto(db);
    await close(id, undefined, before);
    expect((await readReport(db, id)).before_photo).toBe(before);
  });

  it("never replaces the resident's before photo", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await close(id, undefined, "staff-before.jpg");
    expect((await readReport(db, id)).before_photo).toBe("before.jpg");
  });

  it("refuses proof that is not in the photo bucket", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await expect(close(id, "made-up.jpg")).rejects.toThrow(/photo_not_stored/);
    await db.query("insert into storage.objects (bucket_id, name) values ('another-bucket', 'elsewhere.jpg')");
    await expect(close(id, "elsewhere.jpg")).rejects.toThrow(/photo_not_stored/);
    expect((await readReport(db, id)).status).toBe("acknowledged");
  });

  it("refuses a photo another report already uses, or one photo as both before and after", async () => {
    const first = await fileReport(db, barangay);
    const photo = await storePhoto(db);
    await acknowledge(first);
    await close(first, photo);
    const second = await fileReport(db, barangay, { beforePhoto: null });
    await acknowledge(second);
    await expect(close(second, photo, await storePhoto(db))).rejects.toThrow(/photo_not_stored/);
    const twice = await storePhoto(db);
    await expect(close(second, twice, twice)).rejects.toThrow(/photo_not_stored/);
    await expect(close(second, undefined, "made-up.jpg")).rejects.toThrow(/photo_not_stored/);
  });

  it("is refused for staff who do not hold the report", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    const water = await addStaff(db, "water_utility");
    await expect(close(id, undefined, null, water)).rejects.toThrow(/not held by you/);
  });
});

describe("guards that hold even for the server", () => {
  it("cannot skip a status", async () => {
    const id = await fileReport(db, barangay);
    await expect(serverUpdate(id, "status = 'fixed', after_photo = 'a.jpg'")).rejects.toThrow(/cannot move/);
  });

  it("cannot move a status back", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await expect(serverUpdate(id, "status = 'received'")).rejects.toThrow(/cannot move/);
  });

  it.each([
    "created_at = now() - interval '1 day'",
    "category = 'garbage'",
    "location = extensions.st_geogfromtext('SRID=4326;POINT(122.5 10.7)')",
    "barangay_id = null",
    "device_hash = 'other'",
    "before_photo = 'swapped.jpg'",
    "photo_distance_m = 500",
  ])("cannot rewrite what was filed: %s", async (set) => {
    const id = await fileReport(db, barangay);
    await expect(serverUpdate(id, set)).rejects.toThrow(/cannot be changed/);
  });

  it("ignores supplied timestamps and keeps them once set", async () => {
    const id = await fileReport(db, barangay);
    await serverUpdate(id, "acknowledged_at = '2000-01-01'");
    expect((await readReport(db, id)).acknowledged_at).toBeNull();
    await serverUpdate(id, "status = 'acknowledged', acknowledged_at = '2000-01-01'");
    const stamped = (await readReport(db, id)).acknowledged_at as Date;
    expect(stamped.getUTCFullYear()).not.toBe(2000);
    await serverUpdate(id, "acknowledged_at = '2000-01-01'");
    expect((await readReport(db, id)).acknowledged_at).toEqual(stamped);
  });

  it("freezes a fixed report", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await close(id);
    await expect(serverUpdate(id, "after_photo = 'swapped.jpg'")).rejects.toThrow(/fixed report/);
  });

  it("cannot change the responder without a referral note", async () => {
    const id = await fileReport(db, barangay);
    await expect(serverUpdate(id, "responder = 'city_office'")).rejects.toThrow(/check constraint/);
  });
});

describe("referral", () => {
  it("hands the report over, records the note, and leaves the clock alone", async () => {
    const id = await fileReport(db, barangay);
    const before = await readReport(db, id);
    await refer(id, "city_office", "  Needs the city's equipment  ");
    const after = await readReport(db, id);
    expect(after.responder).toBe("city_office");
    expect(after.created_at).toEqual(before.created_at);
    expect(after.status).toBe("received");
    expect((await events(id)).at(-1)).toMatchObject({
      kind: "referred",
      from_responder: "barangay",
      to_responder: "city_office",
      public_note: "Needs the city's equipment",
      actor_id: staff,
    });
  });

  it("moves the right to act to the new holder", async () => {
    const id = await fileReport(db, barangay);
    const city = await addStaff(db, "city_office");
    await refer(id, "city_office", "City road");
    await expect(acknowledge(id)).rejects.toThrow(/not held by you/);
    await acknowledge(id, city);
    await refer(id, "barangay", "Barangay road after all", city);
    await close(id);
    expect((await readReport(db, id)).status).toBe("fixed");
  });

  it.each([null, "", "   ", "x".repeat(281)])("needs a short note, not %j", async (note) => {
    const id = await fileReport(db, barangay);
    await expect(refer(id, "city_office", note)).rejects.toThrow(/check constraint/);
    expect((await readReport(db, id)).responder).toBe("barangay");
  });

  it("must go to a different responder", async () => {
    const id = await fileReport(db, barangay);
    await expect(refer(id, "barangay", "same")).rejects.toThrow(/already held/);
  });

  it("is refused once fixed", async () => {
    const id = await fileReport(db, barangay);
    await acknowledge(id);
    await close(id);
    await expect(refer(id, "city_office", "late")).rejects.toThrow(/fixed report/);
  });

  it("is refused for staff who do not hold the report", async () => {
    const id = await fileReport(db, barangay);
    const water = await addStaff(db, "water_utility");
    await expect(refer(id, "water_utility", "mine", water)).rejects.toThrow(/not held by you/);
  });
});
