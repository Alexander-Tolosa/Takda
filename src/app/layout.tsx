import type { Metadata, Viewport } from "next";
import { Lexend, Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n/client";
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

          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
