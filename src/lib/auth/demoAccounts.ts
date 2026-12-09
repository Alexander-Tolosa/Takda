// FEATURE: staff-login | OWNER: Alexander | STATUS: built
// The demo logins shown on the sign-in page. They are real Supabase accounts created by
// scripts/seed.mjs; this list only decides which buttons to show. The password is public on
// purpose, for judges, and must never be reused anywhere else.
import type { Responder } from "../schemas/report";

export const DEMO_PASSWORD = "takda-demo";

export const DEMO_ACCOUNTS: readonly { email: string; name: string; responder: Responder }[] = [
  { email: "barangay@takda.test", name: "Barangay Calumpang", responder: "barangay" },
  { email: "barangay2@takda.test", name: "Barangay Bakhaw", responder: "barangay" },
  { email: "barangay3@takda.test", name: "Barangay Bito-on", responder: "barangay" },
  { email: "barangay4@takda.test", name: "Barangay Dungon B", responder: "barangay" },
  { email: "city@takda.test", name: "City office", responder: "city_office" },
  { email: "electric@takda.test", name: "Electric utility", responder: "electric_utility" },
  { email: "water@takda.test", name: "Water utility", responder: "water_utility" },
];
