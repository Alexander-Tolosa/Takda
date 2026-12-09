// FEATURE: withdraw | OWNER: Nizon | STATUS: built
import type { T } from "@/lib/i18n/server";
import { submitWithdraw } from "@/app/(public)/reports/[id]/actions";
import { SubmitButton } from "./SubmitButton";

// Shown only to the phone that may withdraw. It sits in a <details>, so it needs no script and
// the button is a second step: a withdrawal cannot be undone.
export function WithdrawReport({ reportId, own, t }: { reportId: string; own: boolean; t: T }) {
  return (
    <section aria-labelledby="withdraw" className="space-y-2">
      <h2 id="withdraw" className="rd-h2">
        {t("withdraw.heading")}
      </h2>
      <details>
        <summary className="btn btn-quiet cursor-pointer">{t("withdraw.summary")}</summary>
        <form action={submitWithdraw} className="mt-3 space-y-3">
          <p className="max-w-prose text-soft">{t(own ? "withdraw.help.original" : "withdraw.help.confirmation")}</p>
          <input type="hidden" name="reportId" value={reportId} />
          <SubmitButton pendingLabel={t("withdraw.pending")} className="btn btn-quiet">
            {t("withdraw.button")}
          </SubmitButton>
        </form>
      </details>
    </section>
  );
}
