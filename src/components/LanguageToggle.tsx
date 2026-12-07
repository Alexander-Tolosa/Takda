// FEATURE: language | OWNER: Herminio | STATUS: built (English only, Hiligaynon pending review)
import { setLanguage } from "@/app/languageActions";
import { LANGUAGES, type Language } from "@/lib/i18n/dictionary";
import type { T } from "@/lib/i18n/server";

// A plain form, so it works with no JavaScript on an old computer. It sits on the dark header.
export function LanguageToggle({ lang, t }: { lang: Language; t: T }) {
  return (
    <form action={setLanguage} role="group" aria-label={t("lang.label")} className="flex overflow-hidden rounded-control border border-wheel">
      {LANGUAGES.map((code) => (
        <button
          key={code}
          type="submit"
          name="lang"
          value={code}
          aria-pressed={code === lang}
          className={`min-h-11 min-w-11 px-3 font-display text-base font-bold uppercase tracking-[0.06em] ${code === lang ? "bg-wheel text-bakelite" : "bg-transparent text-wheel hover:bg-bakelite-2"}`}
        >
          <span aria-hidden="true">{code === "en" ? "EN" : "HIL"}</span>
          <span className="sr-only">{t(code === "en" ? "lang.en" : "lang.hil")}</span>
        </button>
      ))}
    </form>
  );
}
