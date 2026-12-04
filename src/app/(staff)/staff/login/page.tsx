// FEATURE: staff-login | OWNER: Alexander | STATUS: built (demo data)
import { redirect } from "next/navigation";

// The old address still works: sign-in now lives in one place for residents and offices.
export default function StaffLoginPage(): never {
  redirect("/signin");
}
