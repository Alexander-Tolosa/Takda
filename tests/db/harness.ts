import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";

const MIGRATIONS = join(process.cwd(), "supabase", "migrations");

// Only the parts of Supabase the migrations rely on.
const SUPABASE_STUB = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create schema auth;
  create schema extensions;
  create table auth.users (id uuid primary key);
  create schema storage;
  create table storage.objects (bucket_id text not null, name text not null, primary key (bucket_id, name));
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create function auth.jwt() returns jsonb language sql stable as
    $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  grant usage on schema public, auth, extensions to anon, authenticated, service_role;
`;

// Older Supabase projects grant the API roles everything on new objects, so the migrations must
// revoke it. New projects grant nothing, so the migrations must also grant what the app uses.
const OLDER_PROJECT = `
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;
// PostGIS first, so that only the app's own functions lose the right that Postgres gives everyone.
const NEW_PROJECT = `
  create extension postgis with schema extensions;
  alter default privileges revoke execute on functions from public;
`;

export async function createDatabase(project: "older" | "new" = "older"): Promise<PGlite> {
  const db = new PGlite({ extensions: { postgis } });
  await db.exec(SUPABASE_STUB);
  await db.exec(project === "new" ? NEW_PROJECT : OLDER_PROJECT);
  const files = readdirSync(MIGRATIONS).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(readFileSync(join(MIGRATIONS, file), "utf8"));
  }
  return db;
}

type Role = "anon" | "authenticated" | "service_role";

// Runs one statement the way the Supabase API would: as a database role, with the caller's user id.
export async function queryAs<Row>(
  db: PGlite,
  role: Role,
  sql: string,
  params: unknown[] = [],
  userId = "",
  signedInAt?: number, // seconds since 1970, as in the token's amr claim
): Promise<Row[]> {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId]);
    const claims = signedInAt === undefined ? {} : { amr: [{ method: "password", timestamp: signedInAt }] };
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await tx.exec(`set local role ${role}`); // role is a fixed union above, never user input
    return (await tx.query<Row>(sql, params)).rows;
  });
}
