// FEATURE: public-board | OWNER: Nizon | STATUS: skeleton
// Reads the public_reports view only, never the reports table. Parse rows with PublicReport.
import { notImplemented } from "../notImplemented";
import type { PublicReport } from "../schemas/report";

export const listPublicReports: (barangayId?: string) => Promise<PublicReport[]> = async () =>
  notImplemented("public-board");
