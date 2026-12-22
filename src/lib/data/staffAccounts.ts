// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// Server only. Barangay logins for the administrator's list. The database gives the accounts and
// checks the right to see them; the emails live only in Supabase Auth, so they are looked up there.
import { z } from "zod";
import { createAdminClient, createSessionClient } from "../supabase/server";

const Row = z.object({ id: z.uuid(), barangay_name: z.string(), disabled_at: z.string().nullable() });
export type BarangayLogin = { id: string; barangay: string; disabled: boolean; email: string };

const PAGE = 1000;

async function emailsById(): Promise<Map<string, string>> {
  const emails = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await createAdminClient().auth.admin.listUsers({ page, perPage: PAGE });
    if (error) throw new Error(`Could not read the staff emails: ${error.message}`);
    for (const user of data.users) emails.set(user.id, user.email ?? "");
    if (data.users.length < PAGE) return emails;
  }
}

// Throws for anyone who is not an administrator.
async function readAccounts() {
  const { data, error } = await (await createSessionClient()).rpc("staff_accounts");
  if (error) throw new Error(`Could not read the staff accounts: ${error.message}`);
  return z.array(Row).parse(data ?? []);
}

export async function listBarangayLogins(): Promise<BarangayLogin[]> {
  const rows = await readAccounts(); // first: it refuses anyone who may not see the emails
  const emails = await emailsById();
  return rows.map((row) => ({ id: row.id, barangay: row.barangay_name, disabled: row.disabled_at !== null, email: emails.get(row.id) ?? "" }));
}

export async function setLoginDisabled(id: string, disabled: boolean): Promise<void> {
  const { error } = await (await createSessionClient()).rpc("set_staff_disabled", { p_staff_id: id, p_disabled: disabled });
  if (error) throw new Error(`Could not change the staff login: ${error.message}`);
}

// False when Supabase refuses the password itself, for example as too weak.
export async function setTemporaryPassword(id: string, password: string): Promise<boolean> {
  // The service role may change any login, so check first that this one is a barangay's.
  if (!(await readAccounts()).some((row) => row.id === id)) throw new Error("Not a barangay login");
  const { error } = await createAdminClient().auth.admin.updateUserById(id, { password });
  if (error?.code === "weak_password") return false;
  if (error) throw new Error(`Could not set the password: ${error.message}`);
  // After the password, so nobody can slip in with the old one in between.
  const ended = await (await createSessionClient()).rpc("end_staff_sessions", { p_staff_id: id });
  if (ended.error) throw new Error(`Could not end the open sign-ins: ${ended.error.message}`);
  return true;
}
