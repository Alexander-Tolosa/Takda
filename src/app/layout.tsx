import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { LanguageToggle } from "@/components/LanguageToggle";
import { getStaff } from "@/lib/demo/session";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, messagesFor } from "@/lib/i18n/server";
import "./globals.css";

// Both fonts are open source (SIL OFL) and credited in the footer and the README.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "opsz"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Takda", template: "%s · Takda" },
  description: "A public response clock for civic reports in Iloilo City.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#12312b" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getT();
  const signedIn = (await getStaff()) !== null;
  return (
    <html lang={lang === "hil" ? "hil" : "en"} className={`${fraunces.variable} ${jakarta.variable}`}>
      <body>
        <I18nProvider lang={lang} messages={messagesFor(lang)}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
          >
            {t("nav.skip")}
          </a>

          <header className="border-b-2 border-ink bg-wall">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
              <Link href="/" className="flex min-h-11 items-center gap-2 text-ink no-underline" aria-label={t("brand.name")}>
                <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32">
                  <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="3" />
                  <path d="M16 8v8l5 3" fill="none" stroke="var(--color-cobalt)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="font-display text-2xl font-semibold">{t("brand.name")}</span>
              </Link>
              <div className="flex items-center gap-3">
                <BottomNav variant="inline" signedIn={signedIn} />
                <LanguageToggle lang={lang} t={t} />
              </div>
            </div>
            <p className="bg-ink px-4 py-1 text-center text-sm font-semibold text-paper">{t("footer.demo")}</p>
          </header>

          <main id="main" className="mx-auto min-h-[60dvh] max-w-5xl px-4 pb-28 pt-6 md:pb-12">
            {lang === "hil" ? (
              <p role="note" className="mb-4 border-2 border-cobalt bg-cobalt-tint px-3 py-2 text-sm">
                {t("lang.pending")}
              </p>
            ) : null}
            {children}
          </main>

          <footer className="border-t-2 border-ink bg-paper px-4 pb-24 pt-6 text-sm text-soft md:pb-8">
            <div className="mx-auto max-w-5xl space-y-2">
              <p className="font-semibold text-ink">{t("footer.emergency")}</p>
              <p>{t("footer.credits")}</p>
            </div>
          </footer>

          <BottomNav variant="bar" signedIn={signedIn} />
        </I18nProvider>
      </body>
    </html>
  );
}
