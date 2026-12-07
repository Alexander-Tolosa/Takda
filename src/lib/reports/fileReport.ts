// FEATURE: report-filing | OWNER: Alexander | STATUS: built
// Server only. Inserts with the service role; the database sets responder, status and filing time,
// refuses a sixth report from one device in an hour, and links a duplicate. The pin is written as
// "SRID=4326;POINT(lng lat)": longitude first.
import { farFromPin } from "../rules/geo";
import type { ReportInput } from "../schemas/report";
import { createAdminClient } from "../supabase/server";

export class RateLimitedError extends Error {
  constructor() {
    super("rate_limited");
    this.name = "RateLimitedError";
  }
}

export type FiledReport = { id: string; mergedInto: string | null };

export async function fileReport(
  input: ReportInput,
  deviceHash: string,
  photoPath: string,
  photoInApp: boolean,
  photoDistance: number,
): Promise<FiledReport> {
  const admin = createAdminClient();
  // The pin is compared with the barangay centre here, on the server, never trusted from the form.
  const barangay = await admin.from("barangays").select("lat, lng").eq("id", input.barangayId).maybeSingle();
  if (barangay.error) throw new Error(`Could not read the barangay: ${barangay.error.message}`);
  const centre = barangay.data && barangay.data.lat !== null && barangay.data.lng !== null ? { lat: barangay.data.lat as number, lng: barangay.data.lng as number } : null;

  const { data, error } = await admin
    .from("reports")
    .insert({
      category: input.category,
      note: input.note && input.note.length > 0 ? input.note : null,
      location: `SRID=4326;POINT(${input.lng} ${input.lat})`,
      barangay_id: input.barangayId,
      device_hash: deviceHash,
      before_photo: photoPath,
      far_from_pin: centre ? farFromPin(input, centre) : false,
      photo_in_app: photoInApp,
      photo_distance_m: Math.round(photoDistance),
    })
    .select("id, duplicate_of")
    .single();
  if (error) {
    if (error.message.includes("rate_limited")) throw new RateLimitedError();
    throw new Error(`Could not file the report: ${error.message}`);
  }
  return { id: data.id as string, mergedInto: (data.duplicate_of as string | null) ?? null };
}

