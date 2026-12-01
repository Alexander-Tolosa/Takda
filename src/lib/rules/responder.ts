import type { ReportCategory, Responder } from "../schemas/report";

// Mirrors default_responder in the database. Used to tell the resident who will receive a report.
export function defaultResponder(category: ReportCategory): Responder {
  if (category === "electrical") return "electric_utility";
  if (category === "water") return "water_utility";
  return "barangay";
}
