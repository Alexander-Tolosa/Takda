// FEATURE: photos | OWNER: Alexander | STATUS: built
// Server only. The browser sends a JPEG data URL (PhotoData already checked its type and size);
// this stores the file in the public bucket and returns its path and its reused-photo hash
// (null when the file could not be hashed). Only the server uploads.
import { photoHash } from "./photoHash";
import { PHOTO_PREFIX, PhotoData } from "../schemas/photo";
import { createAdminClient } from "../supabase/server";
import { PHOTO_BUCKET } from "./photoUrl";

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

export type StoredPhoto = { path: string; hash: string | null };

export async function uploadPhoto(dataUrl: string): Promise<StoredPhoto> {
  // Checked again: the browser checks are only for convenience.
  const parsed = PhotoData.safeParse(dataUrl);
  if (!parsed.success) throw new UploadError("not a JPEG data URL");
  const bytes = Buffer.from(parsed.data.slice(PHOTO_PREFIX.length), "base64");
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await createAdminClient().storage.from(PHOTO_BUCKET).upload(path, bytes, { contentType: "image/jpeg" });
  if (error) throw new UploadError(`Could not store the photo: ${error.message}`);
  return { path, hash: await photoHash(bytes) };
}
