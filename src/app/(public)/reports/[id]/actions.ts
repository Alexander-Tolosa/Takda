// FEATURE: fix-check | OWNER: Nizon | STATUS: built
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { flagStillBroken, NotEligibleError } from "@/lib/data/fixFlags";
import { NotEligibleError as WithdrawNotEligibleError, withdrawReport } from "@/lib/data/withdraw";
import { movePhotos } from "@/lib/photos/hiddenPhotos";
import { currentDeviceHash } from "@/lib/reports/device";

// The id comes from a hidden field, so it is checked like any other input.
export async function submitStillBroken(formData: FormData): Promise<void> {
  const id = z.uuid().safeParse(formData.get("reportId"));
  if (!id.success) redirect("/board");
  try {
    await flagStillBroken(id.data, await currentDeviceHash());
  } catch (error) {
    // Not eligible just means this phone never took part: show the page as it is.
    if (!(error instanceof NotEligibleError)) throw error;
  }
  revalidatePath(`/reports/${id.data}`);
  // redirect() throws by design, so it stays outside the try block.
  redirect(`/reports/${id.data}?checked=1`);
}

// A withdrawal is final, so the page asks first (a second tap inside a <details>) and the
// database decides again who may do it.
export async function submitWithdraw(formData: FormData): Promise<void> {
  const id = z.uuid().safeParse(formData.get("reportId"));
  if (!id.success) redirect("/board");
  try {
    await withdrawReport(id.data, await currentDeviceHash());
  } catch (error) {
    // Not eligible just means the report changed meanwhile (acknowledged, confirmed): show it as it is.
    if (!(error instanceof WithdrawNotEligibleError)) throw error;
    redirect(`/reports/${id.data}`);
  }
  // The report is gone from every list; its photo should not stay at its old address either.
  await movePhotos();
  revalidatePath("/me");
  revalidatePath("/board");
  // redirect() throws by design, so it stays outside the try block.
  redirect("/me?withdrawn=1");
}
