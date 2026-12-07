// FEATURE: public-board | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { Readout } from "@/components/Readout";
import { getT } from "@/lib/i18n/server";
import type { DictionaryKey } from "@/lib/i18n/dictionary";

// The body of a "not found" page. Each route group renders it inside its own shell, so the
// header and footer appear once; only the root page (unknown addresses) wraps it in a shell itself.
export async function NotFoundMessage({ href, label }: { href: string; label: DictionaryKey }) {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-xl space-y-5 py-8">
      {/* A register stuck at zero, with its disc standing still: nothing is counting here. */}
      <Readout groups={[{ value: 0, digits: 2, unit: t("clock.d") }, { value: 0, digits: 2, unit: t("clock.h") }]} disc spoken="" />
      <h1 className="text-(length:--text-h1)">{t("notfound.title")}</h1>
      <p className="text-lg text-soft">{t("detail.notFound")}</p>
      <Link href={href} className="btn btn-primary">
        {t(label)}
      </Link>
    </div>
  );
}
