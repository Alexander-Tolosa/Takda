// FEATURE: privacy | OWNER: Theodore | STATUS: built
import type { Metadata } from "next";
import { connection } from "next/server";
import { dictionary, type DictionaryKey } from "@/lib/i18n/dictionary";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: dictionary["privacy.title"] };

const SECTIONS: { title: DictionaryKey; items: DictionaryKey[] }[] = [
  { title: "privacy.public.title", items: ["privacy.public.1", "privacy.public.location", "privacy.public.2", "privacy.public.3"] },
  { title: "privacy.kept.title", items: ["privacy.kept.1", "privacy.kept.2", "privacy.kept.3", "privacy.kept.4"] },
  { title: "privacy.not.title", items: ["privacy.not.1", "privacy.not.2", "privacy.not.3"] },
  { title: "privacy.others.title", items: ["privacy.others.1", "privacy.others.2"] },
];

// Says what the code does today. When the code changes what it stores or shows, change this too.
export default async function PrivacyPage() {
  // Read on each request, so setting the contact does not need a new build.
  await connection();
  const { t } = await getT();
  const contact = process.env.PRIVACY_CONTACT?.trim();

  return (
    <article className="max-w-2xl space-y-8">
      <header>
        <h1 className="text-(length:--text-h1)">{t("privacy.title")}</h1>
        <p className="mt-2 text-lg text-soft">{t("privacy.lede")}</p>
      </header>
      {SECTIONS.map(({ title, items }) => (
        <section key={title} aria-labelledby={title} className="space-y-2">
          <h2 id={title} className="text-(length:--text-h2)">{t(title)}</h2>
          <ul className="list-disc space-y-2 pl-5">{items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
        </section>
      ))}
      <section aria-labelledby="removal" className="space-y-2">
        <h2 id="removal" className="text-(length:--text-h2)">{t("privacy.remove.title")}</h2>
        <p>{t("privacy.remove.body")}</p>
        <p className="font-bold [overflow-wrap:anywhere]">{contact ? t("privacy.remove.contact", { contact }) : t("privacy.remove.noContact")}</p>
        <p>{t("privacy.remove.withdraw")}</p>
      </section>
    </article>
  );
}
