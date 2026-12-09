// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// What an office sees: the reports it holds, the ones passed to it, and its own history. Reads the
// public views only. The database still refuses any change the office may not make, so these
// filters decide what is listed, not what is allowed.
import { z } from "zod";
import type { StaffAccount } from "../auth/staff";
import type { AuditKind } from "../rules/auditFilter";
import { defaultResponder } from "../rules/responder";
import { BoardReport, PublicReportEvent, type ReportStatus, type Responder } from "../schemas/report";
import { createPublicClient } from "../supabase/server";
import { listBoard } from "./publicReports";

export type ActivityItem = {
  id: number;
  report_id: string;
  kind: AuditKind;
  category: BoardReport["category"];
  barangay_name: string;
  // The other responder in a referral; null for acknowledge and close.
  other: Responder | null;
  public_note: string | null;
  created_at: string;
};

const WEEK_MS = 7 * 24 * 3_600_000;

// Same rule as the database: the same responder, and barangay staff only in their own barangay.
const holds = (account: StaffAccount, report: Pick<BoardReport, "responder" | "barangay_id">) =>
  account.responder === report.responder && (account.responder !== "barangay" || account.barangay_id === report.barangay_id);

export async function listHeld(account: StaffAccount, status?: ReportStatus): Promise<BoardReport[]> {
  const board = await listBoard({ status, barangayId: account.responder === "barangay" ? (account.barangay_id ?? undefined) : undefined });
  return board
    .filter((report) => holds(account, report))
    .sort((a, b) => (a.status === "fixed" ? 1 : 0) - (b.status === "fixed" ? 1 : 0) || b.age_seconds - a.age_seconds);
}

// Open reports that another responder passed to this account and that it still holds.
export async function listReferredIn(account: StaffAccount): Promise<BoardReport[]> {
  const { data, error } = await createPublicClient().from("public_report_events").select("report_id").eq("kind", "referred").eq("to_responder", account.responder);
  if (error) throw new Error(`Could not read referrals: ${error.message}`);
  const passedIn = new Set(z.array(z.object({ report_id: z.uuid() })).parse(data ?? []).map((row) => row.report_id));
  return (await listHeld(account)).filter((report) => report.status !== "fixed" && passedIn.has(report.id));
}

// This office's own audit trail, newest first, built from the append-only events. Events do not name a
// person, so the log names the office. The holder at the time of an event is found by replaying the
// referrals, because a report may have moved since.
export async function activity(account: StaffAccount, limit = 50): Promise<ActivityItem[]> {
  const client = createPublicClient();
  const eventsResult = await client.from("public_report_events").select("*").in("kind", ["filed", "merged", "acknowledged", "fixed", "referred"]).order("id");
  if (eventsResult.error) throw new Error(`Could not read the history: ${eventsResult.error.message}`);
  const events = z.array(PublicReportEvent).parse(eventsResult.data ?? []);
  if (events.length === 0) return [];

  const ids = [...new Set(events.map((event) => event.report_id))];
  const [reports, barangays] = await Promise.all([
    client.from("public_reports").select("id, category, barangay_id").in("id", ids),
    client.from("barangays").select("id, name"),
  ]);
  if (reports.error) throw new Error(`Could not read the history: ${reports.error.message}`);
  const reportById = new Map(
    z.array(z.object({ id: z.uuid(), category: BoardReport.shape.category, barangay_id: z.uuid() })).parse(reports.data ?? []).map((r) => [r.id, r]),
  );
  const nameById = new Map(z.array(z.object({ id: z.uuid(), name: z.string() })).parse(barangays.data ?? []).map((b) => [b.id, b.name]));

  const items: ActivityItem[] = [];
  for (const event of events) {
    const report = reportById.get(event.report_id);
    // Withdrawn reports leave the office's lists, so they never reach this trail either.
    if (!report || event.kind === "withdrawn") continue;
    const inScope = (holder: Responder) => holds(account, { responder: holder, barangay_id: report.barangay_id });
    const base = {
      id: event.id,
      report_id: report.id,
      category: report.category,
      barangay_name: nameById.get(report.barangay_id) ?? "",
      created_at: event.created_at,
    };
    if (event.kind === "referred") {
      if (event.from_responder && inScope(event.from_responder)) items.push({ ...base, kind: "referred_out", other: event.to_responder, public_note: event.public_note });
      else if (event.to_responder && inScope(event.to_responder)) items.push({ ...base, kind: "referred_in", other: event.from_responder, public_note: event.public_note });
      continue;
    }
    let holder: Responder = defaultResponder(report.category);
    for (const move of events) {
      if (move.report_id === report.id && move.kind === "referred" && move.id <= event.id && move.to_responder) holder = move.to_responder;
    }
    if (inScope(holder)) items.push({ ...base, kind: event.kind, other: null, public_note: null });
  }
  return items.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, limit);
}

// The four numbers on the office dashboard. They count this office's own reports only and are
// never compared with another office (CLAUDE.md rule 11).
export async function officeSummary(account: StaffAccount): Promise<{ needsAction: number; open: number; closedThisWeek: number; passedOnThisWeek: number }> {
  const since = Date.now() - WEEK_MS;
  const [held, history] = await Promise.all([listHeld(account), activity(account, 500)]);
  return {
    needsAction: held.filter((report) => report.status === "received").length,
    open: held.filter((report) => report.status !== "fixed").length,
    closedThisWeek: held.filter((report) => report.fixed_at !== null && Date.parse(report.fixed_at) >= since).length,
    passedOnThisWeek: history.filter((item) => item.kind === "referred_out" && Date.parse(item.created_at) >= since).length,
  };
}
