import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addAdmin, addBarangay, addStaff, fileReport, storePhoto } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

// A new Supabase project gives the API roles no rights by itself. Everything the app does must still
// work there. The other files run on an older project, where a missing grant would go unnoticed.
let db: PGlite;
let barangay: string;

beforeAll(async () => {
  db = await createDatabase("new");
  barangay = await addBarangay(db);
});
const server = <Row>(sql: string, params: unknown[] = []) => queryAs<Row>(db, "service_role", sql, params);

describe("a new Supabase project", () => {
  it("takes a report from filing to fixed, and counts a second phone", async () => {
    const staff = await addStaff(db, "barangay", barangay);
    const id = await fileReport(db, barangay, { beforePhoto: await storePhoto(db), beforePhash: "0f0f0f0f0f0f0f0f" });
    const second = await fileReport(db, barangay, { beforePhoto: await storePhoto(db) });
    expect(await server("select duplicate_of from reports where id = $1", [second])).toEqual([{ duplicate_of: id }]);
    await queryAs(db, "authenticated", "select acknowledge_report($1)", [id], staff);
    await queryAs(db, "authenticated", "select close_report($1, $2)", [id, await storePhoto(db)], staff);
    expect(await queryAs(db, "anon", "select status, confirmations from public_board where id = $1", [id])).toEqual([{ status: "fixed", confirmations: 1 }]);
    await server("select flag_still_broken($1, device_hash) from reports where id = $1", [id]);
    await server("select fix_flag_state($1, 'x')", [id]);
  });

  // As the app files it: no barangay given, so the triggers work it out from the pin.
  it("finds the barangay and the responder from the pin", async () => {
    const [report] = await server<{ barangay_id: string | null; responder: string }>(
      `insert into reports (category, location, device_hash, before_photo, before_phash)
       values ('streetlight', extensions.st_geogfromtext('SRID=4326;POINT(122.5644 10.7202)'), 'pin', 'pin.jpg', '1234123412341234') returning barangay_id, responder`,
    );
    expect(report).toEqual({ barangay_id: expect.any(String), responder: "barangay" });
  });

  it("lets a resident withdraw", async () => {
    const id = await fileReport(db, barangay, { category: "garbage" });
    await server("select withdraw_state($1, device_hash), withdraw_report($1, device_hash) from reports where id = $1", [id]);
    expect(await queryAs(db, "anon", "select id from public_reports where id = $1", [id])).toHaveLength(0);
  });

  it("lets the server add a staff login and the seed script fill the database", async () => {
    const ids = [crypto.randomUUID(), crypto.randomUUID()];
    for (const id of ids) await db.query("insert into auth.users (id) values ($1)", [id]);
    await server("insert into profiles (id, responder, barangay_id) values ($1, 'barangay', $2)", [ids[0], barangay]);
    await server("insert into profiles (id, responder) values ($1, 'city_office') on conflict (id) do update set responder = excluded.responder", [ids[1]]);
    expect(await server("select id from barangays where id = $1", [barangay])).toHaveLength(1);
  });

  it("lets an administrator hide, restore and list, and the server find the files", async () => {
    const admin = await addAdmin(db);
    const id = await fileReport(db, barangay, { category: "drainage", beforePhoto: await storePhoto(db) });
    await queryAs(db, "authenticated", "select hide_report($1, 'photos', 'private')", [id], admin);
    expect(await server("select * from photos_out_of_place()")).toHaveLength(1);
    await queryAs(db, "authenticated", "select restore_report($1, 'photos')", [id], admin);
    await queryAs(db, "authenticated", "select * from moderation_reports(), staff_accounts()", [], admin);
    await queryAs(db, "authenticated", "select * from profiles, office_category_stats(), office_weekly()", [], admin);
  });

  it("shows the public views to everyone and keeps the tables closed", async () => {
    for (const view of ["public_reports", "public_report_events", "public_board", "public_category_stats", "public_still_broken", "public_hidden_reports", "public_hidden_counts", "barangays"]) {
      await queryAs(db, "anon", `select * from ${view}`); // names from the list above, never input
    }
    for (const table of ["reports", "profiles", "report_events", "report_hides", "fix_flags"]) {
      await expect(queryAs(db, "anon", `select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
  });
});
