// FEATURE: public-board | OWNER: Nizon | STATUS: built
import Link from "next/link";
import { Readout } from "@/components/Readout";
import { getT } from "@/lib/i18n/server";

// The body of every "not found" page, without a shell, so a route group that already wraps its
// pages in a shell can show it without drawing a second header inside the first.
export async function NotFoundPanel() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-xl space-y-5 py-8">
      {/* A register stuck at zero, with its disc standing still: nothing is counting here. */}
      <Readout groups={[{ value: 0, digits: 2, unit: t("clock.d") }, { value: 0, digits: 2, unit: t("clock.h") }]} disc spoken="" />
      <h1 className="text-(length:--text-h1)">{t("notfound.title")}</h1>
      <p className="text-lg text-soft">{t("detail.notFound")}</p>
      <Link href="/board" className="btn btn-primary">
        {t("detail.back")}
      </Link>
    </div>
  );
}
