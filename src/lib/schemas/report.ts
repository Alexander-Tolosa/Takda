import { z } from "zod";

// The enum lists mirror supabase/migrations. A test fails if they drift apart.
export const ReportStatus = z.enum(["received", "acknowledged", "fixed"]);
export const ReportCategory = z.enum([
  "pothole",
  "streetlight",
  "drainage",
  "garbage",
  "electrical",
  "water",
  "other",
]);
export const Responder = z.enum(["barangay", "city_office", "electric_utility", "water_utility"]);
export const ReportEventKind = z.enum(["filed", "merged", "acknowledged", "referred", "fixed", "withdrawn", "photos_hidden", "photos_restored", "report_hidden", "report_restored"]);
// What an administrator hides, and the only reasons they may give.
export const HideScope = z.enum(["photos", "report"]);
export const HideReason = z.enum(["private", "offensive", "not_a_problem", "wrong_photo"]);

export type ReportStatus = z.infer<typeof ReportStatus>;
export type ReportCategory = z.infer<typeof ReportCategory>;
export type Responder = z.infer<typeof Responder>;
export type HideScope = z.infer<typeof HideScope>;
export type HideReason = z.infer<typeof HideReason>;

// What a resident sends. Barangay, status, responder and filing time are decided by the server.
// The plain fields, kept apart because a schema with a refine cannot be picked from.
export const ReportFields = z.object({
  category: ReportCategory,
  note: z.string().trim().max(280).optional(),
  // Rough bounding box around Iloilo City: rejects pins outside the service area.
  lat: z.number().min(10.62).max(10.8),
  lng: z.number().min(122.45).max(122.64),
});
export const ReportInput = ReportFields.refine((input) => input.category !== "other" || Boolean(input.note), {
  // "Something else" says nothing by itself, so the resident must describe it.
  path: ["note"],
  message: "note_required_for_other",
});
export type ReportInput = z.infer<typeof ReportInput>;

const timestamp = z.iso.datetime({ offset: true });

// One row of the public_reports view.
export const PublicReport = z.object({
  id: z.uuid(),
  category: ReportCategory,
  note: z.string().nullable(),
  lat: z.number(),
  lng: z.number(),
  barangay_id: z.uuid(),
  responder: Responder,
  status: ReportStatus,
  created_at: timestamp,
  acknowledged_at: timestamp.nullable(),
  fixed_at: timestamp.nullable(),
  duplicate_of: z.uuid().nullable(),
  before_photo: z.string().nullable(),
  after_photo: z.string().nullable(),
  age_seconds: z.number().int().nonnegative(),
  // Only true on reports filed while residents still chose the barangay: the pin was far from its
  // centre. Staff see a warning; the report is never blocked and the clock never waits.
  far_from_pin: z.boolean(),
  // False when the in-app camera did not open and the resident used the file picker instead.
  photo_in_app: z.boolean(),
  // Metres between the camera's position at the shutter and the pin, when the camera gave a
  // usable fix. Staff see a hint; the report is never blocked and the coordinates are not kept.
  photo_distance_m: z.number().int().nonnegative().nullable(),
  // True when a photo looks like one already used by any report. A hint for staff, never a block.
  photo_reused: z.boolean(),
  // True when an administrator hid a photo of this report, or of the report it joined. Its path is then null.
  photos_hidden: z.boolean(),
});
export type PublicReport = z.infer<typeof PublicReport>;

// One row of the public_report_events view.
export const PublicReportEvent = z.object({
  id: z.number().int(),
  report_id: z.uuid(),
  kind: ReportEventKind,
  from_responder: Responder.nullable(),
  to_responder: Responder.nullable(),
  public_note: z.string().nullable(),
  created_at: timestamp,
  hide_reason: HideReason.nullable(),
});
export type PublicReportEvent = z.infer<typeof PublicReportEvent>;

// One row of the public_board view: an original report with its barangay name and how many
// neighbours confirmed it. It has no photos, so the board stays small.
export const BoardReport = PublicReport.omit({ before_photo: true, after_photo: true, photo_reused: true, photos_hidden: true }).extend({
  barangay_name: z.string(),
  confirmations: z.number().int().nonnegative(),
});
export type BoardReport = z.infer<typeof BoardReport>;

// A single report for its own page: the board row plus the proof photo paths.
export const DetailReport = BoardReport.extend({
  before_photo: z.string().nullable(),
  after_photo: z.string().nullable(),
  photo_reused: z.boolean(),
  photos_hidden: z.boolean(),
});
export type DetailReport = z.infer<typeof DetailReport>;

// A barangay with the centre the form can drop the pin on.
export const Barangay = z.object({ id: z.uuid(), name: z.string(), lat: z.number(), lng: z.number() });
export type Barangay = z.infer<typeof Barangay>;

// One row of the public_category_stats view. Categories only: never a barangay, office or company.
export const CategoryStat = z.object({
  category: ReportCategory,
  median_days: z.number().nonnegative(),
  reports: z.number().int().positive(),
});
export type CategoryStat = z.infer<typeof CategoryStat>;
