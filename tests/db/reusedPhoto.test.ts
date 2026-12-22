import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addBarangay, addStaff, fileReport, readReport, storePhoto } from "./fixtures";
import { createDatabase, queryAs } from "./harness";

let db: PGlite;
let barangay: string;
let staff: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
  staff = await addStaff(db, "barangay", barangay);
});

const HASH = "f0f0f0f0f0f0f0f0";
// Flips the lowest `bits` bits of the hash.
const flip = (hash: string, bits: number) => (BigInt(`0x${hash}`) ^ ((1n << BigInt(bits)) - 1n)).toString(16).padStart(16, "0");

const acknowledge = (id: string) => queryAs(db, "authenticated", "select acknowledge_report($1)", [id], staff);
const close = (id: string, after: string, afterHash: string | null, before: string | null = null, beforeHash: string | null = null) =>
  queryAs(db, "authenticated", "select close_report($1, $2, $3, $4, $5)", [id, after, before, afterHash, beforeHash], staff);

describe("reused photo at filing", () => {
  it("does not flag the first photo", async () => {
    const id = await fileReport(db, barangay, { beforePhash: "0123456789abcdef" });
    expect((await readReport(db, id)).photo_reused).toBe(false);
  });

  it("flags the same photo filed again, and a copy a few bits apart", async () => {
    await fileReport(db, barangay, { beforePhash: HASH });
    const same = await fileReport(db, barangay, { beforePhash: HASH });
    const near = await fileReport(db, barangay, { beforePhash: flip(HASH, 6) });
    expect((await readReport(db, same)).photo_reused).toBe(true);
    expect((await readReport(db, near)).photo_reused).toBe(true);
  });

  it("does not flag a photo seven bits apart, or one with no hash", async () => {
    await fileReport(db, barangay, { beforePhash: "aaaaaaaaaaaaaaaa" });
    const far = await fileReport(db, barangay, { beforePhash: flip("aaaaaaaaaaaaaaaa", 7) });
    const none = await fileReport(db, barangay);
    expect((await readReport(db, far)).photo_reused).toBe(false);
    expect((await readReport(db, none)).photo_reused).toBe(false);
  });

  it("rejects a malformed hash", async () => {
    await expect(fileReport(db, barangay, { beforePhash: "not-a-hash" })).rejects.toThrow();
  });
});

describe("reused photo at closing", () => {
  it("flags an after photo that repeats the report's own before photo", async () => {
    const id = await fileReport(db, barangay, { beforePhash: "1111222233334444" });
    await acknowledge(id);
    await close(id, await storePhoto(db), "1111222233334444");
    expect(await readReport(db, id)).toMatchObject({ status: "fixed", photo_reused: true, after_phash: "1111222233334444" });
  });

  it("flags an after photo used on another report", async () => {
    await fileReport(db, barangay, { beforePhash: "5555666677778888" });
    const id = await fileReport(db, barangay, { beforePhash: "9999aaaabbbbcccc" });
    await acknowledge(id);
    await close(id, await storePhoto(db), "5555666677778888");
    expect((await readReport(db, id)).photo_reused).toBe(true);
  });

  it("closes normally, unflagged, with a new photo or none hashed", async () => {
    const fresh = await fileReport(db, barangay, { beforePhash: "ddddeeeeffff0000" });
    await acknowledge(fresh);
    await close(fresh, await storePhoto(db), "0f1e2d3c4b5a6978");
    const unhashed = await fileReport(db, barangay);
    await acknowledge(unhashed);
    await close(unhashed, await storePhoto(db), null);
    expect((await readReport(db, fresh)).photo_reused).toBe(false);
    expect(await readReport(db, unhashed)).toMatchObject({ status: "fixed", photo_reused: false });
  });

  it("checks the before photo staff add when the resident gave none", async () => {
    await fileReport(db, barangay, { beforePhash: "1357913579135791" });
    const id = await fileReport(db, barangay, { beforePhoto: null });
    await acknowledge(id);
    await close(id, await storePhoto(db), "2468024680246802", await storePhoto(db), "1357913579135791");
    expect(await readReport(db, id)).toMatchObject({ photo_reused: true, before_phash: "1357913579135791" });
  });
});

describe("guards on the hashes", () => {
  it.each([
    "photo_reused = true",
    "after_phash = '0000000000000000'",
    "before_phash = '0000000000000000'",
  ])("the server cannot rewrite them: %s", async (set) => {
    const id = await fileReport(db, barangay, { beforePhash: "abababababababab" });
    await expect(queryAs(db, "service_role", `update reports set ${set} where id = $1`, [id])).rejects.toThrow(/cannot be changed/);
  });

  it("never reaches the public views", async () => {
    const { rows } = await db.query<{ column_name: string }>(
      "select column_name from information_schema.columns where table_name in ('public_reports','public_board') and column_name like '%phash%'",
    );
    expect(rows).toEqual([]);
  });
});
