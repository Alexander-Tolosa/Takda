// FEATURE: staff-login | OWNER: Alexander | STATUS: built
import { z } from "zod";

export const StaffAccountForm = z.object({
  // Stored the way signInStaff looks it up.
  email: z.string().trim().toLowerCase().pipe(z.email()),
  // 72 is the most the password hash reads.
  password: z.string().min(8).max(72),
  barangay: z.string().trim().min(1).max(120),
});
