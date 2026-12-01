// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: skeleton
"use server";

// Each action validates its input, then calls the database function of the same purpose
// with the staff member's session (not the service role): acknowledge_report, close_report.
import { notImplemented } from "@/lib/notImplemented";

export async function acknowledgeReport(): Promise<void> {
  notImplemented("staff-dashboard");
}

export async function closeReport(): Promise<void> {
  notImplemented("staff-dashboard");
}
