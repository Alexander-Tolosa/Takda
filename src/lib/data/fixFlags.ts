// FEATURE: fix-check | OWNER: Nizon | STATUS: built
// "Still broken" counts on fixed reports. The count is public; who may flag is decided in the
// database (fix_flag_state), and the device hash never leaves the server (CLAUDE.md rule 5).
import { z } from "zod";
import { createAdminClient, createPublicClient } from "../supabase/server";
import { readAll } from "./readAll";

export const FlagState = z.enum(["unavailable", "can_flag", "flagged"]);
export type FlagState = z.infer<typeof FlagState>;

export class NotEligibleError extends Error {
  constructor() {
    super("not_eligible");
    this.name = "NotEligibleError";
  }
}

// How many people said the fix did not hold. Zero when nobody did.
export async function countStillBroken(reportId: string): Promise<number> {
  const result = await createPublicClient().from("public_still_broken").select("flags").eq("report_id", reportId).maybeSingle();
  if (result.error) throw new Error(`Could not read the check count: ${result.error.message}`);
  return z.object({ flags: z.number().int().nonnegative() }).nullable().parse(result.data)?.flags ?? 0;
}

// The same counts for a whole list, in one query. Reports nobody flagged are absent.
export async function listStillBroken(): Promise<Map<string, number>> {
  const client = createPublicClient();
  const found = await readAll("the check counts", (from, to) =>
    client.from("public_still_broken").select("report_id, flags", { count: "exact" }).order("report_id").range(from, to),
  );
  const rows = z.array(z.object({ report_id: z.string(), flags: z.number().int().nonnegative() })).parse(found);
  return new Map(rows.map((row) => [row.report_id, row.flags]));
}

// A phone that has never filed has no hash, so it can never flag.
export async function flagState(reportId: string, deviceHash: string | null): Promise<FlagState> {
  if (deviceHash === null) return "unavailable";
  const result = await createAdminClient().rpc("fix_flag_state", { p_report_id: reportId, p_device_hash: deviceHash });
  if (result.error) throw new Error(`Could not check the report: ${result.error.message}`);
  return FlagState.parse(result.data);
}

export async function flagStillBroken(reportId: string, deviceHash: string): Promise<void> {
  const result = await createAdminClient().rpc("flag_still_broken", { p_report_id: reportId, p_device_hash: deviceHash });
  if (result.error) {
    if (result.error.message.includes("not_eligible")) throw new NotEligibleError();
    throw new Error(`Could not save your note: ${result.error.message}`);
  }
}
