// FEATURE: photos | OWNER: Nizon | STATUS: built (demo data)
export const PHOTO_MAX_EDGE = 1280;
export const PHOTO_MAX_BYTES = 15 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type PhotoCheck = "ok" | "badType" | "tooBig";

export function checkPhoto(file: { type: string; size: number }): PhotoCheck {
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) return "badType";
  if (file.size > PHOTO_MAX_BYTES) return "tooBig";
  return "ok";
}

// Scale down so the longest edge is at most `max`; never scale up.
export function fitWithin(width: number, height: number, max = PHOTO_MAX_EDGE): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) return { width, height };
  const scale = max / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}
