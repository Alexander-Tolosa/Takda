// FEATURE: offline-queue | OWNER: Nizon | STATUS: skeleton
// Runs in the browser: keep unsent reports and send them when the signal returns.
// Open question: the clock starts when the server receives the report, not when it was queued.
import { notImplemented } from "../notImplemented";
import type { ReportInput } from "../schemas/report";

export const queueReport: (input: ReportInput, photo: Blob) => Promise<void> = async () =>
  notImplemented("offline-queue");

export const sendQueuedReports: () => Promise<void> = async () => notImplemented("offline-queue");
