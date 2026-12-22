// FEATURE: staff-login | OWNER: Alexander | STATUS: built
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth/staff";
import { listBarangays } from "@/lib/data/publicReports";
import { setLoginDisabled, setTemporaryPassword } from "@/lib/data/staffAccounts";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { findBarangayByName } from "@/lib/rules/staffAccounts";
import { StaffAccountForm } from "@/lib/schemas/staffAccount";
import { createAdminClient } from "@/lib/supabase/server";
import { formText } from "../act";

export type AccountError = "not_allowed" | "invalid" | "unknown_barangay" | "email_taken" | "failed";

// On an error the typed email and barangay come back, so the form does not empty them.
export type AccountState =
  | { status: "idle" }
  | { status: "created"; email: string; barangay: string }
  | { status: "error"; error: AccountError; email: string; barangay: string };

export async function createStaffAccount(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const typed = { email: formText(formData, "email"), barangay: formText(formData, "barangay") };
  const fail = (error: AccountError): AccountState => ({ status: "error", error, ...typed });

  // Checked here too: a disabled button does not stop a hand-made request.
  const staff = await requireStaff();
  if (!staff.is_admin) return fail("not_allowed");

  const form = StaffAccountForm.safeParse({ ...typed, password: formText(formData, "password") });
  if (!form.success) return fail("invalid");
  const barangay = findBarangayByName(await listBarangays(), form.data.barangay);
  if (!barangay) return fail("unknown_barangay");

  const admin = createAdminClient();
  const made = await admin.auth.admin.createUser({
    email: form.data.email,
    password: form.data.password,
    // The city office vouches for the address; no confirmation email is sent.
    email_confirm: true,
    // Who added this account. Users cannot edit app_metadata.
    app_metadata: { created_by: staff.id },
  });
  if (made.error) {
    if (made.error.code === "email_exists") return fail("email_taken");
    console.error("Could not create the staff login", made.error);
    return fail("failed");
  }

  const profile = await admin.from("profiles").insert({ id: made.data.user.id, responder: "barangay", barangay_id: barangay.id });
  if (profile.error) {
    console.error("Could not write the staff profile", profile.error);
    // A login without a profile can do nothing and would block the email from being used again.
    const removed = await admin.auth.admin.deleteUser(made.data.user.id);
    if (removed.error) console.error("Could not remove the half-made login", removed.error);
    return fail("failed");
  }
  revalidatePath("/staff/accounts");
  return { status: "created", email: form.data.email, barangay: barangay.name };
}

export type LoginChange = { status: "idle" } | { status: "done" | "error"; message: DictionaryKey };

const Change = z.discriminatedUnion("change", [
  z.object({ change: z.literal("disable"), id: z.uuid() }),
  z.object({ change: z.literal("enable"), id: z.uuid() }),
  z.object({ change: z.literal("password"), id: z.uuid(), password: StaffAccountForm.shape.password }),
]);
const DONE = { disable: "accounts.done.disable", enable: "accounts.done.enable", password: "accounts.done.password" } as const;

export async function changeStaffLogin(_previous: LoginChange, formData: FormData): Promise<LoginChange> {
  await requireAdmin();
  const form = Change.safeParse(Object.fromEntries(formData));
  if (!form.success) return { status: "error", message: "accounts.error.password" };
  const wanted = form.data;
  try {
    if (wanted.change !== "password") await setLoginDisabled(wanted.id, wanted.change === "disable");
    else if (!(await setTemporaryPassword(wanted.id, wanted.password))) return { status: "error", message: "accounts.error.password" };
  } catch (error) {
    console.error("Could not change a staff login", error);
    return { status: "error", message: "accounts.error.change" };
  }
  revalidatePath("/staff/accounts");
  return { status: "done", message: DONE[wanted.change] };
}
