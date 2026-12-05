// FEATURE: referral | OWNER: Nizon | STATUS: built
"use server";

import { StaffError, toStaffError } from "@/lib/data/staffErrors";
import { createSessionClient } from "@/lib/supabase/server";
import { Responder } from "@/lib/schemas/report";
import { act, formText } from "./act";

// The database function checks the holder, the note and that the target differs. The clock never
// resets. The hidden "back" field only picks where to return; it is never used as a redirect address.
export async function referReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const to = Responder.safeParse(formText(formData, "to"));
  const back = formText(formData, "back") === "dashboard" ? "dashboard" : "report";
  await act(
    id,
    "referred",
    async () => {
      if (!to.success) throw new StaffError("same_responder");
      const { error } = await (await createSessionClient()).rpc("refer_report", { p_report_id: id, p_to: to.data, p_note: formText(formData, "note") });
      if (error) throw toStaffError(error);
    },
    back,
  );
}
