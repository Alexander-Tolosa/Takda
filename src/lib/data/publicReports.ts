// FEATURE: public-board | OWNER: Nizon | STATUS: built
// Reads the public views and the barangay list with the anonymous client, never the reports
// table. Every result is parsed with Zod, so a renamed column fails here, loudly, instead of
// showing blank rows.
import { z } from "zod";
import { sortBoard } from "../rules/board";
import {
  Barangay,
  BoardReport,
  DetailReport,
  PublicReport,
  PublicReportEvent,
  type ReportStatus,
} from "../schemas/report";
import { createPublicClient } from "../supabase/server";
import { readAll } from "./readAll";

// A failed read is a bug or an outage, not a user mistake: let the error page show it.
// The client is not generated from the schema, so the rows are `unknown` until Zod has parsed them.
function check(result: { data: unknown; error: { message: string } | null }, what: string): unknown {
  if (result.error) throw new Error(`Could not read ${what}: ${result.error.message}`);
  return result.data;
}

export async function listBarangays(): Promise<Barangay[]> {
  const result = await createPublicClient().from("barangays").select("id, name, lat, lng").not("lat", "is", null).order("name");
  return z.array(Barangay).parse(check(result, "the barangays") ?? []);
}

// Which barangay a pin is in, by the same database rule that files the report. Null outside the city.
export async function barangayAt({ lat, lng }: { lat: number; lng: number }): Promise<string | null> {
  const result = await createPublicClient().rpc("barangay_at", { p_lat: lat, p_lng: lng });
  return z.uuid().nullable().parse(check(result, "the barangay at this pin"));
}

export async function listBoard({ barangayId, status }: { barangayId?: string; status?: ReportStatus } = {}): Promise<BoardReport[]> {
  const client = createPublicClient();
  const rows = await readAll("the board", (from, to) => {
    let query = client.from("public_board").select("*", { count: "exact" });
    if (barangayId) query = query.eq("barangay_id", barangayId);
    if (status) query = query.eq("status", status);
    return query.order("created_at").order("id").range(from, to);
  });
  return sortBoard(z.array(BoardReport).parse(rows));
}

// Counts for the status tabs, honouring the barangay filter but not the status filter.
export async function countByStatus(barangayId?: string): Promise<Record<ReportStatus, number>> {
  const client = createPublicClient();
  // The database counts, so the numbers stay right however many reports there are.
  const count = async (status: ReportStatus): Promise<number> => {
    let query = client.from("public_board").select("id", { count: "exact", head: true }).eq("status", status);
    if (barangayId) query = query.eq("barangay_id", barangayId);
    const result = await query;
    if (result.error || result.count === null) throw new Error(`Could not count the board: ${result.error?.message ?? "no count"}`);
    return result.count;
  };
  const [received, acknowledged, fixed] = await Promise.all([count("received"), count("acknowledged"), count("fixed")]);
  return { received, acknowledged, fixed };
}

// One report with its photos, barangay name and confirmations. Null when it does not exist.
export async function getReport(id: string): Promise<DetailReport | null> {
  // A made-up address must not reach the database as a malformed uuid.
  if (!z.uuid().safeParse(id).success) return null;
  const client = createPublicClient();
  const report = PublicReport.nullable().parse(check(await client.from("public_reports").select("*").eq("id", id).maybeSingle(), "the report"));
  if (!report) return null;
  const [barangay, confirmations] = await Promise.all([
    client.from("barangays").select("name").eq("id", report.barangay_id).maybeSingle(),
    // The board view counts each other phone once. A merged report is not on it, so it has none.
    client.from("public_board").select("confirmations").eq("id", id).maybeSingle(),
  ]);
  return DetailReport.parse({
    ...report,
    barangay_name: z.object({ name: z.string() }).nullable().parse(check(barangay, "the barangay"))?.name ?? "",
    confirmations: z.object({ confirmations: z.number() }).nullable().parse(check(confirmations, "the confirmations"))?.confirmations ?? 0,
  });
}

export async function getEvents(id: string): Promise<PublicReportEvent[]> {
  if (!z.uuid().safeParse(id).success) return [];
  const result = await createPublicClient().from("public_report_events").select("*").eq("report_id", id).order("id");
  return z.array(PublicReportEvent).parse(check(result, "the report history") ?? []);
}
