// FEATURE: report-filing | OWNER: Nizon | STATUS: built (demo data)
"use server";

import { redirect } from "next/navigation";
import { getDemoStore, StoreError } from "@/lib/demo/store";
import { currentDeviceHash } from "@/lib/demo/session";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { distanceMeters } from "@/lib/rules/geo";
import { PhotoData } from "@/lib/schemas/photo";
import { ReportInput } from "@/lib/schemas/report";

export type FormField = "category" | "barangayId" | "pin" | "photo" | "note" | "form";
export type ReportFormState = { errors: Partial<Record<FormField, DictionaryKey>> };

const text = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// Everything the browser sends is checked again here. The browser checks are only for convenience.
export async function submitReport(_previous: ReportFormState, formData: FormData): Promise<ReportFormState> {
  const errors: ReportFormState["errors"] = {};

  const lat = Number.parseFloat(text(formData, "lat"));
  const lng = Number.parseFloat(text(formData, "lng"));
  const parsed = ReportInput.safeParse({
    category: text(formData, "category"),
    barangayId: text(formData, "barangayId"),
    note: text(formData, "note"),
    lat,
    lng,
  });
  const photo = PhotoData.safeParse(text(formData, "photo"));
  // A photo takes the in-app camera when it opened, the file picker when it did not. Either way the
  // report is accepted; staff see which one was used.
  const photoInApp = text(formData, "photoInApp") === "1";
  // The camera's own position at the shutter, when the browser gave one. It is only compared
  // with the pin: the coordinates are thrown away and the distance is kept for staff.
  const photoLat = Number.parseFloat(text(formData, "photoLat"));
  const photoLng = Number.parseFloat(text(formData, "photoLng"));
  const fromCamera =
    Number.isFinite(photoLat) && Math.abs(photoLat) <= 90 && Number.isFinite(photoLng) && Math.abs(photoLng) <= 180;

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "category") errors.category = "error.category";
      else if (field === "barangayId") errors.barangayId = "error.barangay";
      else if (field === "lat" || field === "lng") errors.pin = "error.pin";
      else if (field === "note") errors.note = "error.note";
    }
  }
  if (!photo.success) errors.photo = "error.photo";
  if (!parsed.success || !photo.success || Object.keys(errors).length > 0) return { errors };

  // How far the camera was from the pin, in whole metres. Null when the camera gave no location.
  const photoDistance = fromCamera ? Math.round(distanceMeters({ lat: photoLat, lng: photoLng }, parsed.data)) : null;

  let outcome: { id: string; mergedInto: string | null };
  try {
    outcome = getDemoStore().file(parsed.data, await currentDeviceHash(), photo.data, photoInApp, photoDistance);
  } catch (error) {
    if (error instanceof StoreError && error.code === "rate_limited") return { errors: { form: "error.rate_limited" } };
    // Anything else is a bug, not a user mistake: let Next.js show its error page and log it.
    throw error;
  }

  // redirect() throws by design, so it must stay outside the try block.
  redirect(`/report/done?id=${outcome.mergedInto ?? outcome.id}${outcome.mergedInto ? "&merged=1" : ""}`);
}
