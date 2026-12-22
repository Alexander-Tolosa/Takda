import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { queryAs } from "./harness";

export async function addBarangay(db: PGlite): Promise<string> {
  const id = randomUUID();
  await db.query("insert into barangays (id, name) values ($1, $2)", [id, `Test ${id}`]);
  return id;
}

export async function addStaff(db: PGlite, responder: string, barangayId: string | null = null): Promise<string> {
  const id = randomUUID();
  await db.query("insert into auth.users (id) values ($1)", [id]);
  await db.query("insert into profiles (id, responder, barangay_id) values ($1, $2, $3)", [id, responder, barangayId]);
  return id;
}

export async function addAdmin(db: PGlite): Promise<string> {
  const id = await addStaff(db, "city_office");
  await db.query("update profiles set is_admin = true where id = $1", [id]);
  return id;
}

// Files a report the way the app server will: with the service role.
export async function fileReport(
  db: PGlite,
  barangayId: string,
  options: { category?: string; beforePhoto?: string | null; duplicateOf?: string; beforePhash?: string | null; note?: string | null } = {},
): Promise<string> {
  const { category = "pothole", beforePhoto = "before.jpg", duplicateOf = null, beforePhash = null, note = null } = options;
  const rows = await queryAs<{ id: string }>(
    db,
    "service_role",
    `insert into reports (category, location, barangay_id, device_hash, before_photo, duplicate_of, before_phash, note)
     values ($1, extensions.st_geogfromtext('SRID=4326;POINT(122.56 10.72)'), $2, gen_random_uuid()::text, $3, $4, $5, $6)
     returning id`,
    [category, barangayId, beforePhoto, duplicateOf, beforePhash, note],
  );
  return rows[0].id;
}

// Puts a photo in the bucket, as the app server does before a report is closed, and returns its path.
export async function storePhoto(db: PGlite, name = `${randomUUID()}.jpg`): Promise<string> {
  await db.query("insert into storage.objects (bucket_id, name) values ('report-photos', $1)", [name]);
  return name;
}

export async function readReport(db: PGlite, id: string) {
  const { rows } = await db.query<Record<string, unknown>>("select * from reports where id = $1", [id]);
  return rows[0];
}
