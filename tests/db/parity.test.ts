import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, it } from "vitest";
import { defaultResponder } from "../../src/lib/rules/responder";
import { HideReason, HideScope, ReportCategory, ReportEventKind, ReportStatus, Responder } from "../../src/lib/schemas/report";
import { createDatabase } from "./harness";

// The same lists live in SQL and TypeScript. These tests stop them drifting apart.
let db: PGlite;

beforeAll(async () => {
  db = await createDatabase();
});

it.each([
  ["report_status", ReportStatus],
  ["report_category", ReportCategory],
  ["responder_kind", Responder],
  ["report_event_kind", ReportEventKind],
  ["hide_scope", HideScope],
  ["hide_reason", HideReason],
])("%s has the same values in SQL and TypeScript", async (type, schema) => {
  const { rows } = await db.query<{ value: string }>(
    "select enumlabel as value from pg_enum where enumtypid = $1::text::regtype order by enumsortorder",
    [type],
  );
  expect(rows.map((row) => row.value)).toEqual(schema.options);
});

it.each(ReportCategory.options)("%s gets the same default responder in SQL and TypeScript", async (category) => {
  const { rows } = await db.query<{ responder: string }>(
    "select default_responder($1::text::report_category) as responder",
    [category],
  );
  expect(rows[0].responder).toBe(defaultResponder(category));
});
