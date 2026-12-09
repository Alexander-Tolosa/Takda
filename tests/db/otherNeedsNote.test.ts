import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { addBarangay, fileReport } from "./fixtures";
import { createDatabase } from "./harness";

let db: PGlite;
let barangay: string;

beforeAll(async () => {
  db = await createDatabase();
  barangay = await addBarangay(db);
});

describe("a report in the other category", () => {
  it("is refused with no note, or a blank one", async () => {
    await expect(fileReport(db, barangay, { category: "other" })).rejects.toThrow(/note_required/);
    await expect(fileReport(db, barangay, { category: "other", note: "   " })).rejects.toThrow(/note_required/);
  });

  it("is filed when it has a note", async () => {
    const id = await fileReport(db, barangay, { category: "other", note: "Fallen tree branch" });
    expect(id).toBeTruthy();
  });

  it("leaves other categories alone", async () => {
    expect(await fileReport(db, barangay, { category: "pothole" })).toBeTruthy();
  });
});
