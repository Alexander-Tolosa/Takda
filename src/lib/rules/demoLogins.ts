// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// The demo logins have a public password, so a site with real reports must not offer them. They are
// off unless DEMO_LOGINS is exactly "on". This only closes the app's own door: the accounts must
// also be missing from the database, because Supabase accepts a sign-in directly (docs in README).
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "../auth/demoAccounts";

export const demoLoginsOn = (setting: string | undefined): boolean => setting === "on";

const isDemoEmail = (email: string) => DEMO_ACCOUNTS.some((demo) => demo.email === email.trim().toLowerCase());

// What to sign in with, or null when the attempt must be refused without asking Supabase.
export function loginCredentials(
  typed: { demo: string; email: string; password: string },
  demoOn: boolean,
): { email: string; password: string } | null {
  if (!demoOn && (typed.demo !== "" || isDemoEmail(typed.email))) return null;
  // A demo button sends only the account; the server supplies the demo password. Only a listed
  // account counts, so the field cannot be used to try the demo password on a real one.
  if (typed.demo !== "") return isDemoEmail(typed.demo) ? { email: typed.demo, password: DEMO_PASSWORD } : null;
  return { email: typed.email, password: typed.password };
}
