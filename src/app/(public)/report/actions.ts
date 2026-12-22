// FEATURE: report-filing | OWNER: Nizon | STATUS: built
"use server";

import { redirect } from "next/navigation";
import { barangayAt } from "@/lib/data/publicReports";
import { currentDeviceHash } from "@/lib/reports/device";
import { fileReport, isRateLimited, OutsideCityError, RateLimitedError } from "@/lib/reports/fileReport";
import { UnreadablePhotoError } from "@/lib/photos/cleanPhoto";
import { uploadPhoto } from "@/lib/photos/uploadPhoto";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { distanceMeters, isPinNearFix, isUsableFix } from "@/lib/rules/geo";
import { PhotoData } from "@/lib/schemas/photo";
import { ReportFields, ReportInput } from "@/lib/schemas/report";

export type FormField = "category" | "pin" | "photo" | "location" | "note" | "form";
export type ReportFormState = { errors: Partial<Record<FormField, DictionaryKey>> };

const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// Lets the form name the barangay before sending. Filing decides it again in the database.
export async function findBarangay(lat: number, lng: number): Promise<string | null> {
  const pin = ReportFields.pick({ lat: true, lng: true }).safeParse({ lat, lng });
  return pin.success ? barangayAt(pin.data) : null;
}

// Everything the browser sends is checked again here. The browser checks are only for convenience.
export async function submitReport(_previous: ReportFormState, formData: FormData): Promise<ReportFormState> {
  const errors: ReportFormState["errors"] = {};

  const lat = Number.parseFloat(text(formData, "lat"));
  const lng = Number.parseFloat(text(formData, "lng"));
  const parsed = ReportInput.safeParse({
    category: text(formData, "category"),
    note: text(formData, "note"),
    lat,
    lng,
  });
  const photo = PhotoData.safeParse(text(formData, "photo"));
  // Residents can only take the photo with a camera: the in-page one, or the phone's camera app.
  // The flag tells staff which one was used.
  const photoInApp = text(formData, "photoInApp") === "1";
  // The phone's position at the shutter is required, accurate to 100 m or better, so the office
  // never has to search for the problem. The pin must also be close to it: a report filed from
  // somewhere else is refused. The coordinates are thrown away and the distance is kept for staff.
  const photoLat = Number.parseFloat(text(formData, "photoLat"));
  const photoLng = Number.parseFloat(text(formData, "photoLng"));
  const photoAccuracy = Number.parseFloat(text(formData, "photoAccuracy"));
  // Same rule as the browser, so a form posted by hand cannot skip the accuracy check.
  const fromCamera = isUsableFix({ lat: photoLat, lng: photoLng, accuracy: photoAccuracy });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "category") errors.category = "error.category";
      else if (field === "lat" || field === "lng") errors.pin = "error.pin";
      else if (field === "note") errors.note = issue.message === "note_required_for_other" ? "error.note_other" : "error.note";
    }
  }
  if (!photo.success) errors.photo = "error.photo";
  // Checked here too: the browser check can be skipped by anyone who posts the form by hand.
  else if (!fromCamera) errors.location = "error.location";
  // A pin far from the phone is refused, so a report always comes from the place it points at.
  else if (parsed.success && !isPinNearFix({ lat: photoLat, lng: photoLng, accuracy: photoAccuracy }, parsed.data)) errors.pin = "error.pinTooFar";
  if (!parsed.success || !photo.success || Object.keys(errors).length > 0) return { errors };

  // How far the phone was from the pin, in whole metres.
  const photoDistance = Math.round(distanceMeters({ lat: photoLat, lng: photoLng }, parsed.data));

  let outcome: { id: string; mergedInto: string | null };
  try {
    const deviceHash = await currentDeviceHash();
    if (await isRateLimited(deviceHash)) return { errors: { form: "error.rate_limited" } };
    // Upload first: a report must never point at a photo that was not stored.
    const stored = await uploadPhoto(photo.data);
    outcome = await fileReport(parsed.data, deviceHash, stored, photoInApp, photoDistance);
  } catch (error) {
    if (error instanceof RateLimitedError) return { errors: { form: "error.rate_limited" } };
    if (error instanceof UnreadablePhotoError) return { errors: { photo: "error.photo" } };
    if (error instanceof OutsideCityError) return { errors: { pin: "error.outsideCity" } };
    // Anything else is a bug, not a user mistake: let Next.js show its error page and log it.
    throw error;
  }

  // redirect() throws by design, so it must stay outside the try block.
  redirect(`/report/done?id=${outcome.mergedInto ?? outcome.id}${outcome.mergedInto ? "&merged=1" : ""}`);
}
