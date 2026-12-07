import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/lib/i18n/client";
import { getT, messagesFor } from "@/lib/i18n/server";
import "./globals.css";

// Figtree (SIL OFL) is the one typeface, credited in the footer and the README.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Takda", template: "%s · Takda" },
  description: "A public response clock for civic reports in Iloilo City.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getT();
  return (
    <html lang={lang === "hil" ? "hil" : "en"} className={figtree.variable}>
      <body>
        <I18nProvider lang={lang} messages={messagesFor(lang)}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-surface"
          >
            {t("nav.skip")}
          </a>

          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
