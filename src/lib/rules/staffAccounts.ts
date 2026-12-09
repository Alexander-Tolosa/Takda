// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { DEMO_ACCOUNTS } from "../auth/demoAccounts";
import type { Responder } from "../schemas/report";

// Only the city office adds staff. The demo logins are shut out: their password is public, so
// letting them create accounts would let any visitor become a barangay and close its reports.
export function canCreateStaff({ responder, email }: { responder: Responder; email: string }): boolean {
  return responder === "city_office" && !DEMO_ACCOUNTS.some((demo) => demo.email === email.toLowerCase());
}

// The search box sends a name. Only a whole name counts, so a half-typed one never picks for us.
export function findBarangayByName<B extends { name: string }>(barangays: readonly B[], typed: string): B | undefined {
  const wanted = typed.trim().toLowerCase();
  return barangays.find((barangay) => barangay.name.toLowerCase() === wanted);
}
