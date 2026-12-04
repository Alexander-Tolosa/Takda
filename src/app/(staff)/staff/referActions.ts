// FEATURE: referral | OWNER: Nizon | STATUS: built (demo data)
"use server";

import { getDemoStore, StoreError } from "@/lib/demo/store";
import { Responder } from "@/lib/schemas/report";
import { act, formText } from "./act";

// The store checks the holder, the note length, and that the target differs. The clock never resets.
// The hidden "back" field only picks where to return; it is never used as a redirect address.
export async function referReport(formData: FormData): Promise<void> {
  const id = formText(formData, "id");
  const to = Responder.safeParse(formText(formData, "to"));
  const back = formText(formData, "back") === "dashboard" ? "dashboard" : "report";
  await act(
    id,
    "referred",
    (staff) => {
      if (!to.success) throw new StoreError("same_responder");
      getDemoStore().refer(staff, id, to.data, formText(formData, "note"));
    },
    back,
  );
}
