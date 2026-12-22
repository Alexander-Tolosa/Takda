// FEATURE: moderation | OWNER: Alexander | STATUS: built
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/staff";
import { hideReport, ModerationError, restoreReport } from "@/lib/data/moderation";
import { movePhotos } from "@/lib/photos/hiddenPhotos";
import { reportIdFrom } from "@/lib/rules/reportId";
import { HideReason, HideScope } from "@/lib/schemas/report";
import { formText } from "../act";

// The database hides or restores first; the files follow. If a file cannot be moved the change still
// stands, and the page says so and offers the move again.
async function change(formData: FormData, done: "hidden" | "restored", run: (id: string, scope: HideScope) => Promise<void>): Promise<never> {
  await requireAdmin();
  const id = reportIdFrom(formText(formData, "id"));
  const scope = HideScope.safeParse(formText(formData, "scope"));
  if (!id || !scope.success) redirect("/staff/moderation?flash=error.not_found");
  let outcome: string = done;
  try {
    await run(id, scope.data);
    if (!(await movePhotos()).done) outcome = "photos_waiting";
  } catch (error) {
    if (!(error instanceof ModerationError)) throw error;
    outcome = `error.${error.code}`;
  }
  revalidatePath("/", "layout");
  // redirect() throws by design, so it stays outside the try block.
  redirect(`/staff/moderation?id=${id}&flash=${outcome}`);
}

export async function hide(formData: FormData): Promise<void> {
  const reason = HideReason.safeParse(formText(formData, "reason"));
  if (!reason.success) redirect("/staff/moderation?flash=error.reason_required");
  await change(formData, "hidden", (id, scope) => hideReport(id, scope, reason.data));
}

export async function restore(formData: FormData): Promise<void> {
  await change(formData, "restored", restoreReport);
}

export async function retryMove(): Promise<void> {
  await requireAdmin();
  const { done } = await movePhotos();
  revalidatePath("/staff/moderation");
  redirect(`/staff/moderation?flash=${done ? "photos_moved" : "photos_waiting"}`);
}
