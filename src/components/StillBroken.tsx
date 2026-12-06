// FEATURE: fix-check | OWNER: Nizon | STATUS: built
import type { T } from "@/lib/i18n/server";
import type { FlagState } from "@/lib/data/fixFlags";
import { submitStillBroken } from "@/app/(public)/reports/[id]/actions";
import { SubmitButton } from "./SubmitButton";

// Shown on a fixed report. The count is public and neutral: no red, no ranking, and nothing here
// changes the report. Staff close with proof; residents get a way to say the proof did not hold.
export function StillBroken({ reportId, count, state, justFlagged, t }: { reportId: string; count: number; state: FlagState; justFlagged: boolean; t: T }) {
  return (
    <section aria-labelledby="still-broken" className="space-y-2">
      <h2 id="still-broken" className="text-xl font-semibold">
        {t("detail.stillBroken.heading")}
      </h2>
      <p role="status">{count > 0 ? t("detail.stillBroken.count", { n: count }) : t("detail.stillBroken.none")}</p>
      {state === "can_flag" ? (
        <form action={submitStillBroken} className="space-y-2">
          <p className="max-w-prose text-soft">{t("detail.stillBroken.help")}</p>
          <input type="hidden" name="reportId" value={reportId} />
          <SubmitButton pendingLabel={t("detail.stillBroken.pending")} className="min-h-11 border-2 border-ink bg-paper px-4 font-bold">
            {t("detail.stillBroken.button")}
          </SubmitButton>
        </form>
      ) : null}
      {state === "flagged" && justFlagged ? <p className="font-semibold">{t("detail.stillBroken.done")}</p> : null}
    </section>
  );
}
