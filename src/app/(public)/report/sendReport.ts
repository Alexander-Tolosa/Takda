// FEATURE: report-filing | OWNER: Nizon | STATUS: built
// Runs in the browser. On a weak signal the call to the server can fail with no answer at all.
// Without this the error page would replace the form, and the photo and the note would be lost.
import { unstable_rethrow } from "next/navigation";
import { submitReport, type ReportFormState } from "./actions";

export async function sendReport(previous: ReportFormState, formData: FormData): Promise<ReportFormState> {
  try {
    return await submitReport(previous, formData);
  } catch (error) {
    // A successful send ends in redirect(), which also arrives as a thrown error.
    unstable_rethrow(error);
    console.error("Could not send the report", error);
    // The report may have arrived even so. Sending it again is safe: the same phone's repeat joins
    // the first report and is not counted as a confirmation.
    return { errors: { form: "error.send" } };
  }
}
