// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import { redirect } from "next/navigation";

// The activity page grew into the audit log. The old address keeps working for saved links.
export default function StaffActivityPage(): never {
  redirect("/staff/audit");
}
