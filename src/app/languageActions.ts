// FEATURE: language | OWNER: Herminio | STATUS: built (English only, Hiligaynon pending review)
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { isLanguage } from "@/lib/i18n/dictionary";
import { LANGUAGE_COOKIE } from "@/lib/i18n/server";

export async function setLanguage(formData: FormData): Promise<void> {
  const value = formData.get("lang");
  // Only a known language is stored, so the cookie can never carry anything else.
  if (typeof value !== "string" || !isLanguage(value)) return;
  (await cookies()).set(LANGUAGE_COOKIE, value, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}
