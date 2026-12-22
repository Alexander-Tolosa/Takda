// FEATURE: report-filing | OWNER: Alexander | STATUS: built
// Server only. Inserts with the service role; the database sets barangay (from the pin), responder,
// status and filing time, refuses a sixth report from one device in an hour, and links a duplicate.
// The pin is written as "SRID=4326;POINT(lng lat)": longitude first.
import type { ReportInput } from "../schemas/report";
import { wasRefused } from "../data/refused";
import { removePhotos, type StoredPhoto } from "../photos/uploadPhoto";
import { createAdminClient } from "../supabase/server";

export class RateLimitedError extends Error {
  constructor() {
    super("rate_limited");
    this.name = "RateLimitedError";
  }
}

// Inside the rough box the form checks, but not inside (or within 100 m of) any barangay.
export class OutsideCityError extends Error {
  constructor() {
    super("outside_city");
    this.name = "OutsideCityError";
  }
}

// Asked before the photo is uploaded, so a phone over its limit cannot keep filling the bucket. The
// database trigger is still the real limit and asks again when the report is inserted.
export async function isRateLimited(deviceHash: string): Promise<boolean> {
  const since = new Date(Date.now() - 3_600_000).toISOString();
  const { count, error } = await createAdminClient()
    .from("reports")
    .select("id", { count: "exact", head: true })
    .eq("device_hash", deviceHash)
    .gt("created_at", since);
  if (error) throw new Error(`Could not check the spam limit: ${error.message}`);
  return (count ?? 0) >= 5;
}

export type FiledReport = { id: string; mergedInto: string | null };

export async function fileReport(
  input: ReportInput,
  deviceHash: string,
  photo: StoredPhoto,
  photoInApp: boolean,
  photoDistance: number,
): Promise<FiledReport> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reports")
    .insert({
      category: input.category,
      note: input.note && input.note.length > 0 ? input.note : null,
      location: `SRID=4326;POINT(${input.lng} ${input.lat})`,
      device_hash: deviceHash,
      before_photo: photo.path,
      before_phash: photo.hash,
      photo_in_app: photoInApp,
      photo_distance_m: Math.round(photoDistance),
    })
    .select("id, duplicate_of")
    .single();
  if (error) {
    if (wasRefused(error)) await removePhotos([photo]);
    if (error.message.includes("rate_limited")) throw new RateLimitedError();
    if (error.message.includes("outside_city")) throw new OutsideCityError();
    throw new Error(`Could not file the report: ${error.message}`);
  }
  return { id: data.id as string, mergedInto: (data.duplicate_of as string | null) ?? null };
}

