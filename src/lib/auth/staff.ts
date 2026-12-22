// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Server only. Staff sign in with Supabase Auth. A login without a row in `profiles` is not
// staff: only the service role creates profiles, so signing up alone grants nothing.
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { Responder } from "../schemas/report";
import { createSessionClient } from "../supabase/server";

export type StaffAccount = {
  id: string;
  email: string;
  name: string;
  responder: Responder;
  barangay_id: string | null;
  // May add and disable barangay logins and hide reports. Set by hand in SQL, never by the app.
  is_admin: boolean;
};

const Profile = z.object({ responder: Responder, barangay_id: z.uuid().nullable(), is_admin: z.boolean() });

const OFFICE_NAME: Record<Exclude<Responder, "barangay">, string> = {
  city_office: "City office",
  electric_utility: "Electric utility",
  water_utility: "Water utility",
};

export async function getStaff(): Promise<StaffAccount | null> {
  const supabase = await createSessionClient();
  // getUser asks the Auth server to verify the token; getSession would trust the cookie.
  const { data: auth, error: authError } = await supabase.auth.getUser();
  // No answer is not "signed out": show the error page, not the sign-in form.
  if (isAuthRetryableFetchError(authError)) throw new Error("Could not reach the sign-in service", { cause: authError });
  if (!auth.user) return null;
  // Row level security gives a staff member only their own profile, and none at all when the login is
  // disabled or its password was reset after this sign-in.
  const { data, error } = await supabase.from("profiles").select("responder, barangay_id, is_admin").eq("id", auth.user.id).maybeSingle();
  if (error) throw new Error(`Could not read the staff profile: ${error.message}`);
  const profile = Profile.safeParse(data);
  if (!profile.success) return null;
  let name: string;
  if (profile.data.responder === "barangay") {
    const barangay = await supabase.from("barangays").select("name").eq("id", profile.data.barangay_id).maybeSingle();
    name = `Barangay ${barangay.data?.name ?? ""}`.trim();
  } else {
    name = OFFICE_NAME[profile.data.responder];
  }
  return { id: auth.user.id, email: auth.user.email ?? "", name, ...profile.data };
}

export async function requireStaff(): Promise<StaffAccount> {
  const staff = await getStaff();
  if (!staff) redirect("/signin");
  return staff;
}

export async function requireAdmin(): Promise<StaffAccount> {
  const staff = await requireStaff();
  if (!staff.is_admin) redirect("/staff");
  return staff;
}

export type Role = "staff" | "none";

// Only picks a menu link on public pages, so a sign-in outage must not take those pages down.
export async function getRole(): Promise<Role> {
  try {
    return (await getStaff()) ? "staff" : "none";
  } catch (error) {
    // Next.js signals such as "this page is dynamic" also arrive as errors and must pass through.
    unstable_rethrow(error);
    console.error("Could not check for a staff sign-in", error);
    return "none";
  }
}

// True when the email and password belong to a staff member. A login with no profile is signed
// straight back out, so it cannot keep a session that opens nothing.
export async function signInStaff(email: string, password: string): Promise<boolean> {
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) return false;
  if (await getStaff()) return true;
  await supabase.auth.signOut();
  return false;
}

export async function signOutStaff(): Promise<void> {
  await (await createSessionClient()).auth.signOut();
}
