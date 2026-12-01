// FEATURE: report-filing | OWNER: Alexander | STATUS: skeleton
// Server only. Inserts with the service role; the database sets responder, status and filing time.
// The pin is written as "SRID=4326;POINT(lng lat)": longitude first.
import { notImplemented } from "../notImplemented";
import type { ReportInput } from "../schemas/report";

export const fileReport: (input: ReportInput, deviceHash: string, beforePhoto: string) => Promise<string> =
  async () => notImplemented("report-filing");
