// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
"use server";

import { redirect } from "next/navigation";
import { getDemoStore } from "@/lib/demo/store";
import { signInStaff, signOutStaff } from "@/lib/demo/session";
import { PhotoData } from "@/lib/schemas/photo";
import { act, formText } from "./act";

export type LoginState = { error: boolean };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const account = getDemoStore().findAccount(formText(formData, "email"), formText(formData, "password"));
  if (!account) return { error: true };
  await signInStaff(account);
  redirect("/staff");
}

export async function logout(): Promise<void> {
  await signOutStaff();
  redirect("/staff/login");
}

export async function acknowledgeReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  await act(id, "acknowledged", (staff) => getDemoStore().acknowledge(staff, id));
}

export async function closeReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const after = PhotoData.safeParse(formText(formData, "after"));
  const beforeText = formText(formData, "before");
  const before = beforeText === "" ? null : PhotoData.safeParse(beforeText);
  await act(id, "fixed", (staff) => {
    // A missing or invalid photo is the same as no photo: the store refuses to close.
    getDemoStore().close(staff, id, after.success ? after.data : "", before && before.success ? before.data : null);
  });
}
