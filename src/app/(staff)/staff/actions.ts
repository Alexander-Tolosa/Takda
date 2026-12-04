// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
"use server";

import { redirect } from "next/navigation";
import { DEMO_PASSWORD, getDemoStore } from "@/lib/demo/store";
import { signInResident, signInStaff, signOutStaff } from "@/lib/demo/session";
import { PhotoData } from "@/lib/schemas/photo";
import { act, formText } from "./act";

export type LoginState = { error: boolean };

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const store = getDemoStore();
  // A demo button sends only the account; the server supplies the demo password.
  const demo = formText(formData, "demo");
  const email = demo || formText(formData, "email");
  const password = demo ? DEMO_PASSWORD : formText(formData, "password");
  const account = store.findAccount(email, password);
  if (account) {
    await signInStaff(account);
    redirect("/staff");
  }
  // redirect() throws, so each branch above ends the function.
  if (store.findResident(email, password)) {
    await signInResident();
    redirect("/me");
  }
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
  await act(id, "acknowledged", (staff) => getDemoStore().acknowledge(staff, id), back);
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
