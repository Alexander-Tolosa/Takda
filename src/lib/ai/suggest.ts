// FEATURE: ai | OWNER: Alexander | STATUS: skeleton
// Server only, 3 second timeout, reply validated with Zod. The note is data, never instructions.
// Returning null means "no suggestion", and the app must work normally with that.
import type { ReportCategory } from "../schemas/report";

export type Suggestion = { category: ReportCategory; hazard: boolean; confidence: number; reason: string };

export const suggestForNote: (note: string) => Promise<Suggestion | null> = async () => null;
