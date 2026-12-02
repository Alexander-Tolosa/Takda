// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { getT } from "@/lib/i18n/server";

// Shown while a page is read on a slow network, so a tap never feels ignored.
export default async function Loading() {
  const { t } = await getT();
  return (
    <div role="status" className="py-8">
      <p className="font-display text-2xl">{t("common.loading")}</p>
      <div className="mt-4 space-y-3" aria-hidden="true">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-16 bg-rule motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}
