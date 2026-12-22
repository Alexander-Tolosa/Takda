// FEATURE: report-filing | OWNER: Alexander | STATUS: built
// Server only. The raw device id lives only in an httpOnly cookie. Only its keyed hash reaches the
// database, and only for the spam limit (CLAUDE.md rule 5). Never expose it.
import { cookies } from "next/headers";
import { hashDeviceId } from "./deviceHash";

const DEVICE_COOKIE = "takda_device";
const YEAR = 60 * 60 * 24 * 365;

function salt(): string {
  const value = process.env.DEVICE_HASH_SALT;
  if (!value) throw new Error("DEVICE_HASH_SALT is not set");
  return value;
}

// Read-only version for pages: a page may not set cookies, so a phone that has never filed has no hash.
export async function existingDeviceHash(): Promise<string | null> {
  const deviceId = (await cookies()).get(DEVICE_COOKIE)?.value;
  return deviceId ? hashDeviceId(deviceId, salt()) : null;
}

export async function currentDeviceHash(): Promise<string> {
  const jar = await cookies();
  let deviceId = jar.get(DEVICE_COOKIE)?.value;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    jar.set(DEVICE_COOKIE, deviceId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: YEAR });
  }
  return hashDeviceId(deviceId, salt());
}
