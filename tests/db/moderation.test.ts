import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addAdmin, addBarangay, addStaff, readReport, storePhoto } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let staff: string;
let admin: string;
let cityOffice: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  staff = await addStaff(db, "barangay", barangay);
  admin = await addAdmin(db);
  cityOffice = await addStaff(db, "city_office"); // like the demo city login: no admin right
});

// Each report gets its own place, so none merge unless a test asks for it.
let lat = 10.5;
async function filed({ at = (lat += 0.01), device = crypto.randomUUID() as string } = {}) {
  const photo = await storePhoto(db);
  const [row] = await queryAs<{ id: string; duplicate_of: string | null }>(
    db,
    "service_role",
    `insert into reports (category, note, location, barangay_id, device_hash, before_photo)
     values ('pothole', 'a note', extensions.st_geogfromtext('SRID=4326;POINT(122.56 ' || $1::text || ')'), $2, $3, $4) returning id, duplicate_of`,
    [at, barangay, device, photo],
  );
  return { ...row, photo, at };
}
const as = <Row>(user: string, sql: string, params: unknown[] = []) => queryAs<Row>(db, "authenticated", sql, params, user);
const hide = (id: string, scope: string, user = admin) => as(user, "select hide_report($1, $2, 'private')", [id, scope]);
const restore = (id: string, scope: string, user = admin) => as(user, "select restore_report($1, $2)", [id, scope]);
const shown = async (id: string) => (await queryAs<Record<string, unknown>>(db, "anon", "select * from public_reports where id = $1", [id])).at(0);
const kinds = async (id: string) => (await db.query<{ kind: string }>("select kind from report_events where report_id = $1 order by id", [id])).rows.map((r) => r.kind);
const close = async (id: string, after: string) => {
  await as(staff, "select acknowledge_report($1)", [id]);
  await as(staff, "select close_report($1, $2)", [id, after]);
};
const misplaced = async () =>
  new Map((await queryAs<{ path: string; make_public: boolean }>(db, "service_role", "select * from photos_out_of_place()")).map((r) => [r.path, r.make_public]));

describe("who may hide", () => {
  it.each(["barangay staff", "a city office login without the admin right"])("refuses %s", async (who) => {
    const user = who === "barangay staff" ? staff : cityOffice;
    const { id } = await filed();
    for (const call of [hide(id, "report", user), restore(id, "report", user), as(user, "select * from moderation_reports()"), as(user, "select * from staff_accounts()")]) {
      await expect(call).rejects.toThrow(/not an administrator/);
    }
    expect(await shown(id)).toBeDefined();
  });

  it("keeps the hide table, the file list and the admin right out of reach of the API", async () => {
    for (const sql of ["select * from report_hides", "delete from report_hides", "select * from photos_out_of_place()", "update profiles set is_admin = true"]) {
      await expect(as(admin, sql)).rejects.toThrow(/permission denied/);
    }
    await expect(queryAs(db, "anon", "select hide_report(gen_random_uuid(), 'report', 'private')")).rejects.toThrow(/permission denied/);
  });

  it("gives the admin right to the city office only", async () => {
    await expect(db.query("update profiles set is_admin = true where id = $1", [staff])).rejects.toThrow(/admins_are_city_office/);
  });
});

describe("hiding photos", () => {
  it("removes the photo from public view and leaves the report and its clock", async () => {
    const { id } = await filed();
    const before = await readReport(db, id);
    await hide(id, "photos");
    expect(await shown(id)).toMatchObject({ before_photo: null, photos_hidden: true, status: "received", note: "a note" });
    expect(await readReport(db, id)).toEqual(before);
    const [event] = await queryAs<Record<string, unknown>>(db, "anon", "select * from public_report_events where report_id = $1 and kind = 'photos_hidden'", [id]);
    expect(event.hide_reason).toBe("private");
    expect(event).not.toHaveProperty("actor_id");
  });

  it("lets the office close the report, and shows the new proof photo", async () => {
    const { id } = await filed();
    await hide(id, "photos");
    const after = await storePhoto(db);
    await close(id, after);
    expect(await shown(id)).toMatchObject({ status: "fixed", before_photo: null, after_photo: after, photos_hidden: true });
  });

  it("can hide and restore the photos of a fixed report", async () => {
    const { id, photo } = await filed();
    const after = await storePhoto(db);
    await close(id, after);
    await hide(id, "photos");
    expect(await shown(id)).toMatchObject({ before_photo: null, after_photo: null });
    await restore(id, "photos");
    expect(await shown(id)).toMatchObject({ before_photo: photo, after_photo: after, photos_hidden: false });
    expect(await kinds(id)).toEqual(["filed", "acknowledged", "fixed", "photos_hidden", "photos_restored"]);
  });

  it("offers to hide a newer photo without showing the first one again", async () => {
    const newer = async (id: string) => (await as<{ newer_photos: boolean }>(admin, "select newer_photos from moderation_reports($1)", [id]))[0].newer_photos;
    const { id } = await filed();
    expect(await newer(id)).toBe(false); // nothing hidden yet, so nothing is newer
    await hide(id, "photos");
    expect(await newer(id)).toBe(false);
    await close(id, await storePhoto(db));
    expect(await newer(id)).toBe(true);
    await hide(id, "photos");
    expect(await newer(id)).toBe(false);
    expect(await shown(id)).toMatchObject({ before_photo: null, after_photo: null });
    expect(await kinds(id)).not.toContain("photos_restored");
  });

  it("covers the merged reports too, but not one that joins later", async () => {
    const original = await filed();
    const merged = await filed({ at: original.at });
    expect(merged.duplicate_of).toBe(original.id);
    await hide(original.id, "photos");
    const later = await filed({ at: original.at });
    expect(later.duplicate_of).toBe(original.id);
    expect((await shown(merged.id))?.before_photo).toBeNull();
    expect((await shown(later.id))?.before_photo).toBe(later.photo);
  });

  it("refuses a report with no photo", async () => {
    const { rows } = await db.query<{ id: string }>(
      `insert into reports (category, location, barangay_id, device_hash) values ('garbage', extensions.st_geogfromtext('SRID=4326;POINT(122.5 10.4)'), $1, 'x') returning id`,
      [barangay],
    );
    await expect(hide(rows[0].id, "photos")).rejects.toThrow(/no_photo/);
  });
});

describe("hiding a whole report", () => {
  it("removes it from every public list and says so, with the reason", async () => {
    const { id } = await filed();
    await hide(id, "report");
    expect(await shown(id)).toBeUndefined();
    expect(await queryAs(db, "anon", "select id from public_board where id = $1", [id])).toHaveLength(0);
    expect(await queryAs(db, "anon", "select id from public_report_events where report_id = $1", [id])).toHaveLength(0);
    const [notice] = await queryAs<Record<string, unknown>>(db, "anon", "select * from public_hidden_reports where id = $1", [id]);
    expect(Object.keys(notice).sort()).toEqual(["hidden_at", "id", "reason"]);
    await restore(id, "report");
    expect(await shown(id)).toBeDefined();
    expect(await kinds(id)).toEqual(["filed", "report_hidden", "report_restored"]);
  });

  it("stops staff from acting until it is restored", async () => {
    const { id } = await filed();
    await hide(id, "report");
    await expect(as(staff, "select acknowledge_report($1)", [id])).rejects.toThrow(/not held/);
    await restore(id, "report");
    await as(staff, "select acknowledge_report($1)", [id]);
  });

  it("hides the merged reports with their original, or one merged report alone", async () => {
    const original = await filed();
    const merged = await filed({ at: original.at });
    const confirmations = async () => (await queryAs<{ n: number }>(db, "anon", "select confirmations n from public_board where id = $1", [original.id])).at(0)?.n;
    expect(await confirmations()).toBe(1);
    await hide(merged.id, "report");
    expect(await confirmations()).toBe(0);
    await restore(merged.id, "report");
    await hide(original.id, "report");
    expect(await shown(merged.id)).toBeUndefined();
  });

  it("never takes in a new report", async () => {
    const original = await filed();
    await hide(original.id, "report");
    expect((await filed({ at: original.at })).duplicate_of).toBeNull();
  });

  it("leaves the public and the office figures, and is counted", async () => {
    const figures = async () => ({
      stats: (await queryAs<{ reports: number }>(db, "anon", "select reports from public_category_stats where category = 'pothole'")).at(0)?.reports ?? 0,
      office: (await as<{ n: number }>(staff, "select sum(open_count + fixed_count)::int n from office_category_stats()")).at(0)?.n ?? 0,
      weekly: (await as<{ n: number }>(staff, "select sum(filed)::int n from office_weekly()")).at(0)?.n ?? 0,
      hidden: (await queryAs<{ reports: number }>(db, "anon", "select reports from public_hidden_counts"))[0].reports,
    });
    const { id } = await filed();
    const before = await figures();
    await hide(id, "report");
    expect(await figures()).toEqual({ stats: before.stats - 1, office: before.office - 1, weekly: before.weekly - 1, hidden: before.hidden + 1 });
  });

  it("refuses an unknown or withdrawn report, and restoring what is not hidden", async () => {
    await expect(hide("00000000-0000-4000-8000-000000000000", "report")).rejects.toThrow(/report_not_found/);
    const { id } = await filed({ device: "phone-w" });
    await expect(restore(id, "report")).rejects.toThrow(/not_hidden/);
    await queryAs(db, "service_role", "select withdraw_report($1, 'phone-w')", [id]);
    await expect(hide(id, "report")).rejects.toThrow(/report_not_found/);
  });
});

describe("the moderation list", () => {
  it("shows an administrator a hidden report with its photo, and finds any other by id", async () => {
    const hidden = await filed();
    const open = await filed();
    await hide(hidden.id, "report");
    const list = await as<{ id: string; before_photo: string; report_reason: string }>(admin, "select * from moderation_reports()");
    expect(list.find((r) => r.id === hidden.id)).toMatchObject({ before_photo: hidden.photo, report_reason: "private" });
    expect(list.map((r) => r.id)).not.toContain(open.id);
    expect(await as(admin, "select * from moderation_reports($1)", [open.id])).toHaveLength(1);
  });
});

describe("photo files", () => {
  const moved = (path: string, bucket: string) => db.query("update storage.objects set bucket_id = $2 where name = $1", [path, bucket]);

  it("lists a hidden photo until it is private, and a restored one until it is public", async () => {
    const { id, photo } = await filed();
    expect((await misplaced()).has(photo)).toBe(false);
    await hide(id, "photos");
    expect((await misplaced()).get(photo)).toBe(false);
    await moved(photo, "hidden-photos");
    expect((await misplaced()).has(photo)).toBe(false);
    await restore(id, "photos");
    expect((await misplaced()).get(photo)).toBe(true);
  });

  it("lists the photo of a withdrawn report", async () => {
    const { id, photo } = await filed({ device: "phone-x" });
    await queryAs(db, "service_role", "select withdraw_report($1, 'phone-x')", [id]);
    expect((await misplaced()).get(photo)).toBe(false);
  });

  it("leaves a photo that another visible report uses", async () => {
    const { id, photo } = await filed();
    await db.query(
      `insert into reports (category, location, barangay_id, device_hash, before_photo) values ('drainage', extensions.st_geogfromtext('SRID=4326;POINT(122.5 10.3)'), $1, 'y', $2)`,
      [barangay, photo],
    );
    await hide(id, "report");
    expect((await misplaced()).has(photo)).toBe(false);
  });
});

describe("staff logins", () => {
  const profile = (user: string, signedInAt?: number) => queryAs(db, "authenticated", "select id from profiles", [], user, signedInAt);
  const now = () => Math.floor(Date.now() / 1000);

  it("shuts a disabled login out of everything at once", async () => {
    const user = await addStaff(db, "barangay", barangay);
    const { id } = await filed();
    expect(await profile(user)).toHaveLength(1);
    await as(admin, "select set_staff_disabled($1, true)", [user]);
    expect(await profile(user, now() + 5)).toHaveLength(0);
    await expect(as(user, "select acknowledge_report($1)", [id])).rejects.toThrow(/not held/);
    expect(await as(user, "select * from office_category_stats()")).toHaveLength(0);
    expect((await as<{ n: number }>(user, "select sum(filed)::int n from office_weekly()"))[0].n).toBe(0);
  });

  it("does not revive an old sign-in when the login is enabled again", async () => {
    const user = await addStaff(db, "barangay", barangay);
    await as(admin, "select set_staff_disabled($1, true)", [user]);
    await as(admin, "select set_staff_disabled($1, false)", [user]);
    expect(await profile(user, now() - 60)).toHaveLength(0);
    expect(await profile(user, now() + 5)).toHaveLength(1);
  });

  it("ends older sign-ins after a password reset, and refuses a token without a sign-in time", async () => {
    const user = await addStaff(db, "barangay", barangay);
    await as(admin, "select end_staff_sessions($1)", [user]);
    expect(await profile(user, now() - 60)).toHaveLength(0);
    expect(await profile(user)).toHaveLength(0);
    expect(await profile(user, now() + 5)).toHaveLength(1);
  });

  it("ends a sign-in made in the same second as the reset", async () => {
    const user = await addStaff(db, "barangay", barangay);
    await db.query("update profiles set signed_out_before = to_timestamp(1800000000.4) where id = $1", [user]);
    expect(await profile(user, 1800000000)).toHaveLength(0);
    expect(await profile(user, 1800000001)).toHaveLength(1);
  });

  it("takes the admin right from a disabled administrator", async () => {
    const user = await addAdmin(db);
    await db.query("update profiles set disabled_at = now() where id = $1", [user]);
    await expect(as(user, "select * from moderation_reports()")).rejects.toThrow(/not an administrator/);
  });

  it("manages barangay logins only, and only for an administrator", async () => {
    for (const target of [admin, cityOffice]) {
      await expect(as(admin, "select set_staff_disabled($1, true)", [target])).rejects.toThrow(/staff_not_found/);
      await expect(as(admin, "select end_staff_sessions($1)", [target])).rejects.toThrow(/staff_not_found/);
    }
    await expect(as(cityOffice, "select set_staff_disabled($1, true)", [staff])).rejects.toThrow(/not an administrator/);
    await expect(as(cityOffice, "select end_staff_sessions($1)", [staff])).rejects.toThrow(/not an administrator/);
    expect((await as<{ id: string }>(admin, "select id from staff_accounts()")).map((r) => r.id)).toContain(staff);
  });
});
