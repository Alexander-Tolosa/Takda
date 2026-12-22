"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The last resort, when the root layout itself fails. It replaces that layout, so it has no labels
// provider and brings its own styles.
import { dictionary } from "@/lib/i18n/dictionary";
import type { ErrorPageProps } from "@/components/ErrorMessage";
import "./globals.css";

export default function GlobalError({ retry }: ErrorPageProps) {
  return (
    <html lang="en">
      <body>
        <title>{dictionary["errorpage.title"]}</title>
        <main className="mx-auto max-w-xl space-y-5 px-4 py-8">
          <h1 className="text-(length:--text-h1)">{dictionary["errorpage.title"]}</h1>
          <p className="text-lg text-soft">{dictionary["errorpage.body"]}</p>
          <button type="button" className="btn btn-primary" onClick={() => retry()}>
            {dictionary["errorpage.retry"]}
          </button>
          <p className="font-semibold">{dictionary["footer.emergency"]}</p>
        </main>
      </body>
    </html>
  );
}
