// FEATURE: spam-limit | OWNER: Alexander | STATUS: built (demo data)
// Server only. Never log or return the raw device id or the hash.
import { createHmac } from "node:crypto";

// A keyed hash, so the stored value cannot be matched to a device without the salt.
export function hashDeviceId(deviceId: string, salt: string): string {
  if (salt === "") throw new Error("DEVICE_HASH_SALT is empty");
  return createHmac("sha256", salt).update(deviceId).digest("hex");
}
