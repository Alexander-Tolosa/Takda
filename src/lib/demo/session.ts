// FEATURE: demo-data | OWNER: Alexander | STATUS: built (stand-in for Supabase Auth)
// Server only. Demo sign-in keeps the account id in a cookie. This is NOT secure and exists only so
// judges can try the staff screens; Supabase Auth replaces it. Never ship this to production.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDemoStore, type StaffAccount } from "./store";
import { hashDeviceId } from "../reports/deviceHash";

const STAFF_COOKIE = "takda_staff";
const DEVICE_COOKIE = "takda_device";
const YEAR = 60 * 60 * 24 * 365;

export async function getStaff(): Promise<StaffAccount | null> {
  const id = (await cookies()).get(STAFF_COOKIE)?.value;
  return id ? getDemoStore().getAccount(id) : null;
}

export async function requireStaff(): Promise<StaffAccount> {
  const staff = await getStaff();
  if (!staff) redirect("/staff/login");
  return staff;
}

export async function signInStaff(account: StaffAccount): Promise<void> {
  (await cookies()).set(STAFF_COOKIE, account.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}

export async function signOutStaff(): Promise<void> {
  (await cookies()).delete(STAFF_COOKIE);
}

// The raw device id lives only in an httpOnly cookie. Only its keyed hash reaches the store.
export async function currentDeviceHash(): Promise<string> {
  const jar = await cookies();
  let deviceId = jar.get(DEVICE_COOKIE)?.value;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    jar.set(DEVICE_COOKIE, deviceId, { httpOnly: true, sameSite: "lax", path: "/", maxAge: YEAR });
  }
  const salt = process.env.DEVICE_HASH_SALT;
  if (!salt && process.env.NODE_ENV === "production") throw new Error("DEVICE_HASH_SALT is not set");
  return hashDeviceId(deviceId, salt || "takda-demo-salt");
}
