import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Barlow_Semi_Condensed, Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, messagesFor } from "@/lib/i18n/server";
import "./globals.css";

// All three fonts are open source (SIL OFL) and credited in the footer and the README.
// Barlow Condensed for headings and stamps, Barlow Semi Condensed for the register digits,
// Public Sans for text. The CSS variable names differ from the tokens in globals.css on purpose.
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-condensed", display: "swap" });
const digits = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-semi", display: "swap" });
const sans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Takda", template: "%s · Takda" },
  description: "A public response clock for civic reports in Iloilo City.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#151817" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getT();
  return (
    <html lang={lang === "hil" ? "hil" : "en"} className={`${display.variable} ${digits.variable} ${sans.variable}`}>
      <body>
        <I18nProvider lang={lang} messages={messagesFor(lang)}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-bakelite focus:px-4 focus:py-3 focus:text-wheel"
          >
            {t("nav.skip")}
          </a>

          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
