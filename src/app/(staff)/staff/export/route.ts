// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import { getStaff } from "@/lib/auth/staff";
import { listHeld } from "@/lib/data/staffReports";
import { toCsv } from "@/lib/rules/csv";
import { filterReports, parseReportFilters } from "@/lib/rules/reportFilter";

// The reports this office holds, as a spreadsheet. It reads the same public view the dashboard
// reads, so it can never include the device hash or the resident's photos, and it holds only this
// office's reports. The same filters as the Reports page apply.
export async function GET(request: Request): Promise<Response> {
  const staff = await getStaff();
  if (!staff) return new Response("Sign in first.", { status: 401 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const reports = filterReports(await listHeld(staff), parseReportFilters(params));
  const csv = toCsv(
    ["id", "category", "status", "barangay", "held_by", "filed_at", "acknowledged_at", "fixed_at", "neighbours_confirmed", "note"],
    reports.map((r) => [r.id, r.category, r.status, r.barangay_name, r.responder, r.created_at, r.acknowledged_at, r.fixed_at, r.confirmations, r.note]),
  );
  return new Response(`﻿${csv}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="takda-reports.csv"',
      "cache-control": "private, no-store",
    },
  });
}
