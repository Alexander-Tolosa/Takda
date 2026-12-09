// FEATURE: referral | OWNER: Nizon | STATUS: built
import { Forward } from "lucide-react";
import { referReport } from "@/app/(staff)/staff/referActions";
import type { T } from "@/lib/i18n/server";
import { Responder } from "@/lib/schemas/report";
import { SubmitButton } from "./SubmitButton";
import { Select } from "@/components/Select";

// Staff pick the holding responder and say why in a short public note. The clock never resets.
// The ids carry the report id because the dashboard shows one of these under every row.
export function ReferForm({
  id,
  responder,
  back,
  t,
}: {
  id: string;
  responder: Responder;
  back: "dashboard" | "reports" | "report";
  t: T;
}) {
  return (
    <form action={referReport} className="space-y-3 rounded-housing border border-line bg-surface p-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <h3 className="sr-only">{t("action.refer.title")}</h3>
      <div>
        <label htmlFor={`to-${id}`} className="label">
          {t("action.refer.to")}
        </label>
        <Select id={`to-${id}`} name="to" defaultValue="" required>
          <option value="" disabled>
            —
          </option>
          {Responder.options
            .filter((option) => option !== responder)
            .map((option) => (
              <option key={option} value={option}>
                {t(`responder.${option}`)}
              </option>
            ))}
        </Select>
      </div>
      <div>
        <label htmlFor={`note-${id}`} className="label">
          {t("action.refer.note")}
        </label>
        <textarea
          id={`note-${id}`}
          name="note"
          rows={2}
          maxLength={280}
          required
          className="field"
          aria-describedby={`refer-help-${id}`}
        />
        <p id={`refer-help-${id}`} className="help">
          {t("action.refer.help")}
        </p>
      </div>
      <SubmitButton className="btn btn-quiet" pendingLabel={t("action.sending")}>
        <Forward aria-hidden="true" size={20} />
        {t("action.refer.submit")}
      </SubmitButton>
    </form>
  );
}
