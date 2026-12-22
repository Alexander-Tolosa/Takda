// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import type { PostgrestError } from "@supabase/supabase-js";

// The codes the staff screens already know how to show (see the flash messages).
export type StaffErrorCode =
  | "not_found"
  | "not_held"
  | "bad_transition"
  | "photo_required"
  | "camera_required"
  | "note_required"
  | "same_responder"
  | "fixed";

export class StaffError extends Error {
  constructor(readonly code: StaffErrorCode) {
    super(code);
    this.name = "StaffError";
  }
}

// Turns a database refusal into a code the screen can translate. An error nobody expected is
// re-thrown, because it is a bug, and staff should never see raw database text.
export function toStaffError(error: Pick<PostgrestError, "code" | "message">): StaffError {
  const text = error.message;
  // Checked first: "fixed" appears inside several other messages.
  if (text.includes("fixed report cannot be changed")) return new StaffError("fixed");
  if (error.code === "42501" || text.includes("not held")) return new StaffError("not_held");
  if (text.includes("cannot move")) return new StaffError("bad_transition");
  if (text.includes("fixed_needs_photos") || text.includes("photo_not_stored")) return new StaffError("photo_required");
  if (text.includes("referral_is_explained") || text.includes("public_note")) return new StaffError("note_required");
  if (text.includes("already held")) return new StaffError("same_responder");
  throw new Error(`Unexpected database error: ${text}`);
}
