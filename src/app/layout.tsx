import type { Metadata, Viewport } from "next";
import { Lexend, Public_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { LanguageToggle } from "@/components/LanguageToggle";
import { getRole } from "@/lib/demo/session";
import { I18nProvider } from "@/lib/i18n/client";
import { HILIGAYNON_READY } from "@/lib/i18n/dictionary";
import { getT, messagesFor } from "@/lib/i18n/server";
import "./globals.css";

// Both fonts are open source (SIL OFL) and credited in the footer and the README.
// Lexend for headings (the face e.gov.ph uses), Public Sans for text and the clock digits.
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend", display: "swap" });
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Takda", template: "%s · Takda" },
  description: "A public response clock for civic reports in Iloilo City.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b2e33" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getT();
  const role = await getRole();
  return (
    <html lang={lang === "hil" ? "hil" : "en"} className={`${lexend.variable} ${sans.variable}`}>
      <body>
        <I18nProvider lang={lang} messages={messagesFor(lang)}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
          >
            {t("nav.skip")}
          </a>

          <header className="bg-paper">
            {/* A government site opens with a banner that says what kind of site this is. */}
            <p className="bg-river px-4 py-1.5 text-center text-sm font-semibold text-on-strong">{t("footer.demo")}</p>
            <div className="border-b-4 border-river">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
                <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
                  <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32">
                    <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="3" />
                    <path d="M16 8v8l5 3" fill="none" stroke="var(--color-river)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="font-display text-2xl font-semibold">{t("brand.name")}</span>
                </Link>
                <div className="flex items-center gap-3">
                  <BottomNav variant="inline" role={role} />
                  {HILIGAYNON_READY ? <LanguageToggle lang={lang} t={t} /> : null}
                </div>
              </div>
            </div>
          </header>

          <main id="main" className="mx-auto min-h-[60dvh] max-w-6xl px-4 pb-28 pt-6 md:pb-12">
            {lang === "hil" ? (
              <p role="note" className="mb-4 border-2 border-cobalt bg-cobalt-tint px-3 py-2 text-sm">
                {t("lang.pending")}
              </p>
            ) : null}
            {children}
          </main>

          <footer className="bg-ink px-4 pb-24 pt-8 text-sm text-river-tint md:pb-10">
            <div className="mx-auto max-w-6xl space-y-2">
              <p className="font-semibold text-on-strong">{t("footer.emergency")}</p>
              <p>{t("footer.credits")}</p>
            </div>
          </footer>

          <BottomNav variant="bar" role={role} />
        </I18nProvider>
      </body>
    </html>
  );
}
