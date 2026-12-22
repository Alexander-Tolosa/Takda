// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
// Not a "use server" file, so it can export a plain helper shared by the staff actions.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff, type StaffAccount } from "@/lib/auth/staff";
import { StaffError } from "@/lib/data/staffErrors";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

// Where a form returns to. Only these three words are accepted, never an address from the form.
export type Back = "dashboard" | "reports" | "report";
export const parseBack = (value: string): Back => (value === "dashboard" || value === "reports" ? value : "report");

export const formText = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// The address carries only a short code; the words come from the dictionary.
const MESSAGES: Record<string, DictionaryKey> = {
  acknowledged: "flash.acknowledged",
  fixed: "flash.fixed",
  referred: "flash.referred",
  hidden: "flash.hidden",
  restored: "flash.restored",
  photos_moved: "flash.photos_moved",
  photos_waiting: "flash.photos_waiting",
  "error.not_found": "error.not_found",
  "error.not_held": "error.not_held",
  "error.bad_transition": "error.bad_transition",
  "error.photo_required": "error.photo_required",
  "error.camera_required": "error.camera_required",
  "error.note_required": "error.note_required",
  "error.same_responder": "error.same_responder",
  "error.fixed": "error.fixed",
  "error.no_photo": "error.no_photo",
  "error.not_hidden": "error.not_hidden",
  "error.not_allowed": "error.not_allowed",
  "error.reason_required": "error.reason_required",
};

// An unknown code still shows a sentence, never the raw code from the address.
export function flashMessage(code: string | undefined): { key: DictionaryKey; isError: boolean } | null {
  if (!code) return null;
  return { key: MESSAGES[code] ?? "error.generic", isError: code.startsWith("error.") };
}

// Runs a store change as the signed-in account, then returns to the page the form was on with a message.
// Every rule (holder, order, proof, note) is enforced by the database functions, never only in the form.
export async function act(
  id: string,
  done: "acknowledged" | "fixed" | "referred",
  run: (staff: StaffAccount) => Promise<void>,
  back: Back = "report",
): Promise<never> {
  const staff = await requireStaff();
  let outcome: string = done;
  try {
    await run(staff);
  } catch (error) {
    if (!(error instanceof StaffError)) throw error;
    outcome = `error.${error.code}`;
  }
  revalidatePath("/", "layout");
  // redirect() throws by design, so it stays outside the try block.
  // A successful referral hands the report to another office, so this office can no longer open
  // its page: go back to the list instead of a "not found".
  const list = back === "reports" ? "/staff/reports" : "/staff";
  const toList = back !== "report" || outcome === "referred";
  redirect(`${toList ? list : `/staff/reports/${id}`}?flash=${outcome}`);
}
