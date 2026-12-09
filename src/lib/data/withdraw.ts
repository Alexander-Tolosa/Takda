// FEATURE: withdraw | OWNER: Nizon | STATUS: built
// Server only. Who may withdraw is decided in the database (withdraw_state), with the hash the app
// computed from the device cookie. The hash itself never leaves the server.
import { z } from "zod";
import { createAdminClient } from "../supabase/server";

export const WithdrawState = z.enum(["withdraw_report", "withdraw_confirmation", "unavailable"]);
export type WithdrawState = z.infer<typeof WithdrawState>;

export class NotEligibleError extends Error {
  constructor() {
    super("This phone cannot withdraw that report.");
  }
}

// A phone that has never filed has no hash, so it can never withdraw.
export async function withdrawState(reportId: string, deviceHash: string | null): Promise<WithdrawState> {
  if (deviceHash === null) return "unavailable";
  const result = await createAdminClient().rpc("withdraw_state", { p_report_id: reportId, p_device_hash: deviceHash });
  if (result.error) throw new Error(`Could not check the report: ${result.error.message}`);
  return WithdrawState.parse(result.data);
}

export async function withdrawReport(reportId: string, deviceHash: string): Promise<void> {
  const result = await createAdminClient().rpc("withdraw_report", { p_report_id: reportId, p_device_hash: deviceHash });
  if (result.error) {
    if (result.error.message.includes("not_eligible")) throw new NotEligibleError();
    throw new Error(`Could not withdraw the report: ${result.error.message}`);
  }
}
