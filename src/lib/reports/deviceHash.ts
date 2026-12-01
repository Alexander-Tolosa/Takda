// FEATURE: spam-limit | OWNER: Alexander | STATUS: skeleton
// Server only. Hash the device id with DEVICE_HASH_SALT. Never log or return the raw id or the hash.
import { notImplemented } from "../notImplemented";

export const hashDeviceId: (deviceId: string) => string = () => notImplemented("spam-limit");
