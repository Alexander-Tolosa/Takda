// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// What an office sees: the reports it holds, the ones passed to it, and its own history. Reads the
// public views only. The database still refuses any change the office may not make, so these
// filters decide what is listed, not what is allowed.
import { z } from "zod";
import type { StaffAccount } from "../auth/staff";
import type { AuditKind } from "../rules/auditFilter";
import { defaultResponder } from "../rules/responder";
import { BoardReport, PublicReportEvent, ReportEventKind, type ReportStatus, type Responder } from "../schemas/report";
import { createPublicClient } from "../supabase/server";
import { listBoard } from "./publicReports";
import { readAll } from "./readAll";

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

// The steps an office takes. Hiding is the administrator's, and a withdrawn report leaves the lists.
const OfficeEvent = PublicReportEvent.extend({ kind: ReportEventKind.extract(["filed", "merged", "acknowledged", "fixed", "referred"]) });
type OfficeEvent = z.infer<typeof OfficeEvent>;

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
  const client = createPublicClient();
  const rows = await readAll("referrals", (from, to) =>
    client.from("public_report_events").select("report_id", { count: "exact" }).eq("kind", "referred").eq("to_responder", account.responder).order("id").range(from, to),
  );
  const passedIn = new Set(z.array(z.object({ report_id: z.uuid() })).parse(rows).map((row) => row.report_id));
  return (await listHeld(account)).filter((report) => report.status !== "fixed" && passedIn.has(report.id));
}

// This office's own audit trail, newest first, built from the append-only events. Events do not name a
// person, so the log names the office. The holder at the time of an event is found by replaying the
// referrals, because a report may have moved since.
export async function activity(account: StaffAccount, limit = 50): Promise<ActivityItem[]> {
  const client = createPublicClient();
  const [eventRows, reportRows, barangays] = await Promise.all([
    readAll("the history", (from, to) =>
      client.from("public_report_events").select("*", { count: "exact" }).in("kind", OfficeEvent.shape.kind.options).order("id").range(from, to),
    ),
    // Every report the office could ever have held, not a list of ids: an address with hundreds of
    // ids in it is refused. Barangay staff only ever hold reports in their own barangay.
    readAll("the history", (from, to) => {
      let query = client.from("public_reports").select("id, category, barangay_id", { count: "exact" });
      if (account.barangay_id) query = query.eq("barangay_id", account.barangay_id);
      return query.order("created_at").order("id").range(from, to);
    }),
    client.from("barangays").select("id, name"),
  ]);
  if (barangays.error) throw new Error(`Could not read the history: ${barangays.error.message}`);
  const events = z.array(OfficeEvent).parse(eventRows);
  const movesByReport = new Map<string, OfficeEvent[]>();
  for (const event of events) {
    if (event.kind !== "referred") continue;
    movesByReport.set(event.report_id, [...(movesByReport.get(event.report_id) ?? []), event]);
  }

  const reportById = new Map(
    z.array(z.object({ id: z.uuid(), category: BoardReport.shape.category, barangay_id: z.uuid() })).parse(reportRows).map((r) => [r.id, r]),
  );
  const nameById = new Map(z.array(z.object({ id: z.uuid(), name: z.string() })).parse(barangays.data ?? []).map((b) => [b.id, b.name]));

  const items: ActivityItem[] = [];
  for (const event of events) {
    const report = reportById.get(event.report_id);
    if (!report) continue;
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
    for (const move of movesByReport.get(report.id) ?? []) {
      if (move.id <= event.id && move.to_responder) holder = move.to_responder;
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
