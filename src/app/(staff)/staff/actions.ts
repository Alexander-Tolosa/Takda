// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
"use server";

import { redirect } from "next/navigation";
import { signInStaff, signOutStaff } from "@/lib/auth/staff";
import { DEMO_PASSWORD } from "@/lib/auth/demoAccounts";
import { StaffError, toStaffError } from "@/lib/data/staffErrors";
import { uploadPhoto } from "@/lib/photos/uploadPhoto";
import { PhotoData } from "@/lib/schemas/photo";
import { createSessionClient } from "@/lib/supabase/server";
import { act, formText } from "./act";

export type LoginState = { error: boolean };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  // A demo button sends only the account; the server supplies the demo password.
  const demo = formText(formData, "demo");
  const email = demo || formText(formData, "email");
  const password = demo ? DEMO_PASSWORD : formText(formData, "password");
  if (await signInStaff(email, password)) redirect("/staff");
  // redirect() throws, so the line above ends the function when the sign-in works.
  return { error: true };
}

export async function logout(): Promise<void> {
  await signOutStaff();
  redirect("/signin");
}

export async function acknowledgeReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  // The row button asks to return to the list; the report page button stays on the report.
  const back = formText(formData, "back") === "dashboard" ? "dashboard" : "report";
  await act(
    id,
    "acknowledged",
    async () => {
      const { error } = await (await createSessionClient()).rpc("acknowledge_report", { p_report_id: id });
      if (error) throw toStaffError(error);
    },
    back,
  );
}

export async function closeReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const after = PhotoData.safeParse(formText(formData, "after"));
  const beforeText = formText(formData, "before");
  const before = beforeText === "" ? null : PhotoData.safeParse(beforeText);
  await act(id, "fixed", async () => {
    // A missing or invalid photo is the same as no photo: the database refuses to close.
    if (!after.success) throw new StaffError("photo_required");
    const afterPath = await uploadPhoto(after.data);
    const beforePath = before && before.success ? await uploadPhoto(before.data) : null;
    const { error } = await (await createSessionClient()).rpc("close_report", {
      p_report_id: id,
      p_after_photo: afterPath,
      p_before_photo: beforePath,
    });
    if (error) throw toStaffError(error);
  });
}
