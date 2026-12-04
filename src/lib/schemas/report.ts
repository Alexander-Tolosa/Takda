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
export const ReportEventKind = z.enum(["filed", "merged", "acknowledged", "referred", "fixed"]);

export type ReportStatus = z.infer<typeof ReportStatus>;
export type ReportCategory = z.infer<typeof ReportCategory>;
export type Responder = z.infer<typeof Responder>;

// What a resident sends. Status, responder and filing time are decided by the server.
export const ReportInput = z.object({
  category: ReportCategory,
  note: z.string().trim().max(280).optional(),
  // Rough bounding box around Iloilo City: rejects pins outside the service area.
  lat: z.number().min(10.62).max(10.8),
  lng: z.number().min(122.45).max(122.64),
  barangayId: z.uuid(),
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
  // Stored at filing, when the pin is far from the centre of the barangay the resident chose.
  // Staff see a warning; the report is never blocked and the clock never waits.
  far_from_pin: z.boolean(),
  // False when the in-app camera did not open and the resident used the file picker instead.
  photo_in_app: z.boolean(),
  // Metres between the camera's position at the shutter and the pin, when the camera gave a
  // usable fix. Staff see a hint; the report is never blocked and the coordinates are not kept.
  photo_distance_m: z.number().int().nonnegative().nullable(),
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
});
export type PublicReportEvent = z.infer<typeof PublicReportEvent>;
