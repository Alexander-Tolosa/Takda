// FEATURE: moderation | OWNER: Alexander | STATUS: built
// Hiding and restoring. The database checks for an administrator in every function here, so a
// hand-made request gets no further than the page does.
import { z } from "zod";
import { HideReason, ReportCategory, ReportStatus, type HideScope } from "../schemas/report";
import { createPublicClient, createSessionClient } from "../supabase/server";

const ModerationReport = z.object({
  id: z.uuid(),
  category: ReportCategory,
  note: z.string().nullable(),
  barangay_name: z.string(),
  status: ReportStatus,
  created_at: z.string(),
  duplicate_of: z.uuid().nullable(),
  before_photo: z.string().nullable(),
  after_photo: z.string().nullable(),
  photos_reason: HideReason.nullable(),
  report_reason: HideReason.nullable(),
  // Something of the report it joined is hidden, which covers this one as well.
  hidden_with_original: z.boolean(),
  // A photo was added after the photos were hidden, so it is public.
  newer_photos: z.boolean(),
});
export type ModerationReport = z.infer<typeof ModerationReport>;

// Every report with something hidden, or just the one asked for.
export async function moderationReports(id?: string): Promise<ModerationReport[]> {
  const { data, error } = await (await createSessionClient()).rpc("moderation_reports", id ? { p_report_id: id } : {});
  if (error) throw new Error(`Could not read the hidden reports: ${error.message}`);
  return z.array(ModerationReport).parse(data ?? []);
}

export type ModerationErrorCode = "not_found" | "no_photo" | "not_hidden" | "not_allowed";
export class ModerationError extends Error {
  constructor(readonly code: ModerationErrorCode) {
    super(code);
  }
}

function refuse(error: { code?: string; message: string }): never {
  if (error.message.includes("report_not_found")) throw new ModerationError("not_found");
  if (error.message.includes("no_photo")) throw new ModerationError("no_photo");
  if (error.message.includes("not_hidden")) throw new ModerationError("not_hidden");
  if (error.code === "42501") throw new ModerationError("not_allowed");
  throw new Error(`Could not change what is hidden: ${error.message}`);
}

export async function hideReport(id: string, scope: HideScope, reason: HideReason): Promise<void> {
  const { error } = await (await createSessionClient()).rpc("hide_report", { p_report_id: id, p_scope: scope, p_reason: reason });
  if (error) refuse(error);
}

export async function restoreReport(id: string, scope: HideScope): Promise<void> {
  const { error } = await (await createSessionClient()).rpc("restore_report", { p_report_id: id, p_scope: scope });
  if (error) refuse(error);
}

// Why a report cannot be seen, for its own page. Null when it is not hidden.
export async function hiddenReason(id: string): Promise<HideReason | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await createPublicClient().from("public_hidden_reports").select("reason").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not check for a hidden report: ${error.message}`);
  return z.object({ reason: HideReason }).nullable().parse(data)?.reason ?? null;
}

export async function hiddenCounts(): Promise<{ reports: number; photos: number }> {
  const { data, error } = await createPublicClient().from("public_hidden_counts").select("reports, photos").single();
  if (error) throw new Error(`Could not count the hidden reports: ${error.message}`);
  return z.object({ reports: z.number().int(), photos: z.number().int() }).parse(data);
}
