// FEATURE: photos | OWNER: Nizon | STATUS: built (demo data)
import { z } from "zod";

// The browser shrinks every photo to JPEG before sending. The server accepts nothing else, so a
// crafted request cannot slip in another file type or an oversized body.
export const PHOTO_PREFIX = "data:image/jpeg;base64,";
export const PHOTO_MAX_CHARS = 1_400_000;

export const PhotoData = z
  .string()
  .max(PHOTO_MAX_CHARS)
  .refine((value) => value.startsWith(PHOTO_PREFIX) && /^[A-Za-z0-9+/]+={0,2}$/.test(value.slice(PHOTO_PREFIX.length)), {
    message: "not a JPEG data URL",
  });
