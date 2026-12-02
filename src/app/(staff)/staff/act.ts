// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
// Not a "use server" file, so it can export a plain helper shared by the staff actions.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { StoreError, type StaffAccount } from "@/lib/demo/store";
import { requireStaff } from "@/lib/demo/session";

export const formText = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

// Runs a store change as the signed-in account, then returns to the report with a message.
// Every rule (holder, order, proof, note) is enforced in the store, never only in the form.
export async function act(id: string, done: "acknowledged" | "fixed" | "referred", run: (staff: StaffAccount) => void): Promise<never> {
  const staff = await requireStaff();
  let outcome: string = done;
  try {
    run(staff);
  } catch (error) {
    if (!(error instanceof StoreError)) throw error;
    outcome = `error.${error.code}`;
  }
  revalidatePath("/", "layout");
  // redirect() throws by design, so it stays outside the try block.
  redirect(`/staff/reports/${id}?flash=${outcome}`);
}
