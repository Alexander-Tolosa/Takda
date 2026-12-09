"use client";
// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { PhotoField } from "@/components/PhotoField";
import { SubmitButton } from "@/components/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { closeReport } from "../../actions";

// Closing is final and public, so it takes two taps: take the photos, then confirm. The photos
// come from the camera only, like a resident's.
export function CloseForm({ id, needsBefore }: { id: string; needsBefore: boolean }) {
  const t = useT();
  const [confirming, setConfirming] = useState(false);
  // Closing needs the after photo, so the button waits for it instead of failing after two taps.
  const [hasAfter, setHasAfter] = useState(false);

  return (
    <form action={closeReport} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="help">{t("action.close.help")}</p>
      <PhotoField
        name="after"
        label={t("action.close.after")}
        onPicked={() => setHasAfter(true)}
        onRemoved={() => {
          setHasAfter(false);
          setConfirming(false);
        }}
      />
      {needsBefore ? <PhotoField name="before" label={t("action.close.before")} /> : null}

      {confirming ? (
        <div role="alert" className="flex flex-wrap gap-2 rounded-field border border-line bg-received-tint p-3">
          <SubmitButton className="btn btn-primary" pendingLabel={t("action.sending")}>
            <BadgeCheck aria-hidden="true" size={20} />
            {t("action.close.confirm")}
          </SubmitButton>
          <button type="button" className="btn btn-quiet" onClick={() => setConfirming(false)}>
            {t("action.close.cancel")}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            className="btn btn-primary w-full sm:w-auto"
            disabled={!hasAfter}
            aria-describedby="close-need-photo"
            onClick={() => setConfirming(true)}
          >
            {t("action.close.button")}
          </button>
          {!hasAfter ? (
            <p id="close-need-photo" className="help">
              {t("action.close.needPhoto")}
            </p>
          ) : null}
        </div>
      )}
    </form>
  );
}
