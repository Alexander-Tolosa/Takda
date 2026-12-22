// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
"use server";

import { redirect } from "next/navigation";
import { signInStaff, signOutStaff } from "@/lib/auth/staff";
import { StaffError, toStaffError } from "@/lib/data/staffErrors";
import { wasRefused } from "@/lib/data/refused";
import { UnreadablePhotoError } from "@/lib/photos/cleanPhoto";
import { removePhotos, uploadPhoto, type StoredPhoto } from "@/lib/photos/uploadPhoto";
import { demoLoginsOn, loginCredentials } from "@/lib/rules/demoLogins";
import { PhotoData } from "@/lib/schemas/photo";
import { createSessionClient } from "@/lib/supabase/server";
import { act, formText, parseBack } from "./act";

export type LoginState = { error: boolean };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const typed = { demo: formText(formData, "demo"), email: formText(formData, "email"), password: formText(formData, "password") };
  const credentials = loginCredentials(typed, demoLoginsOn(process.env.DEMO_LOGINS));
  if (credentials && (await signInStaff(credentials.email, credentials.password))) redirect("/staff");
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
  const back = parseBack(formText(formData, "back"));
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
    // Staff photos come from the camera too (CLAUDE.md rule 16). The form sets these flags only
    // for a photo taken by the in-app camera or the phone's camera app, never for a chosen file.
    // This is checked again here because a hand-made request can skip the form.
    if (formText(formData, "afterInApp") !== "1" || (before?.success && formText(formData, "beforeInApp") !== "1")) {
      throw new StaffError("camera_required");
    }
    let afterPhoto: StoredPhoto;
    let beforePhoto: StoredPhoto | null;
    try {
      afterPhoto = await uploadPhoto(after.data);
      beforePhoto = before && before.success ? await uploadPhoto(before.data) : null;
    } catch (error) {
      if (error instanceof UnreadablePhotoError) throw new StaffError("photo_required");
      throw error;
    }
    // The database compares the hashes and flags a reused photo; it never refuses the close for it.
    const { error } = await (await createSessionClient()).rpc("close_report", {
      p_report_id: id,
      p_after_photo: afterPhoto.path,
      p_before_photo: beforePhoto?.path ?? null,
      p_after_phash: afterPhoto.hash,
      p_before_phash: beforePhoto?.hash ?? null,
    });
    if (error && wasRefused(error)) await removePhotos([afterPhoto, beforePhoto]);
    if (error) throw toStaffError(error);
  });
}
