// FEATURE: language | OWNER: Herminio | STATUS: built (English only, Hiligaynon pending review)
import { setLanguage } from "@/app/languageActions";
import { LANGUAGES, type Language } from "@/lib/i18n/dictionary";
import type { T } from "@/lib/i18n/server";

// A plain form, so it works with no JavaScript on an old computer.
export function LanguageToggle({ lang, t }: { lang: Language; t: T }) {
  return (
    <form action={setLanguage} role="group" aria-label={t("lang.label")} className="flex overflow-hidden rounded-lg border-2 border-ink">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="submit"
          name="lang"
          value={code}
          aria-pressed={code === lang}
          className={`min-h-11 min-w-11 px-3 text-sm font-bold ${code === lang ? "bg-ink text-paper" : "bg-transparent text-ink hover:bg-paper"}`}
        >
          <span aria-hidden="true">{code === "en" ? "EN" : "HIL"}</span>
          <span className="sr-only">{t(code === "en" ? "lang.en" : "lang.hil")}</span>
        </button>
      ))}
    </form>
  );
}
