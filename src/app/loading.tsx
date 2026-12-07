// FEATURE: public-board | OWNER: Nizon | STATUS: built
import { getT } from "@/lib/i18n/server";

// Shown while a page is read on a slow network, so a tap never feels ignored. The blanks are
// shaped like ledger rows with a register at the end; they only sweep when motion is allowed.
export default async function Loading() {
  const { t } = await getT();
  return (
    <div role="status" className="py-8">
      <p className="font-display text-2xl font-bold uppercase tracking-[0.06em]">{t("common.loading")}</p>
      <div className="ledger mt-4" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex min-h-[4.5rem] items-center justify-between gap-4 px-1 py-4 sm:px-3">
            <div className="flex-1 space-y-2">
              <div className="skel h-5 w-2/5" />
              <div className="skel h-3.5 w-3/5" />
            </div>
            <span className="skel-reg">
              {[0, 1, 2, 3].map((wheel) => (
                <span key={wheel} className="skel" />
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
