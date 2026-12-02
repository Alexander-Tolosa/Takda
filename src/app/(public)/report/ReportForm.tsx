"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built (demo data)
import { useActionState, useState } from "react";
import { Send } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { PhotoField } from "@/components/PhotoField";
import { PinPicker, type Pin } from "@/components/PinPicker";
import { useT } from "@/lib/i18n/client";
import { defaultResponder } from "@/lib/rules/responder";
import { ReportCategory } from "@/lib/schemas/report";
import { submitReport, type ReportFormState } from "./actions";

const NOTE_MAX = 280;
const initial: ReportFormState = { errors: {} };

export function ReportForm({ barangays }: { barangays: { id: string; name: string }[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(submitReport, initial);
  const [category, setCategory] = useState<string>("");
  const [pin, setPin] = useState<Pin | null>(null);
  const [noteLength, setNoteLength] = useState(0);
  const { errors } = state;
  const errorList = Object.entries(errors);
  const parsed = ReportCategory.safeParse(category);

  return (
    <form action={action} className="space-y-8" noValidate>
      {errorList.length > 0 ? (
        <div role="alert" className="border-2 border-brick bg-brick-tint p-4">
          <p className="font-bold">{t("report.errors.title")}</p>
          <ul className="mt-1 list-disc pl-5">
            {errorList.map(([field, key]) => (
              <li key={field}>{t(key)}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="font-display text-2xl font-semibold">1. {t("report.step1")}</legend>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-invalid={Boolean(errors.category)}>
          {ReportCategory.options.map((value) => (
            <label
              key={value}
              className={`flex min-h-16 cursor-pointer items-center gap-3 border-2 p-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt ${
                category === value ? "border-cobalt bg-cobalt-tint" : "border-ink bg-paper"
              }`}
            >
              <input
                type="radio"
                name="category"
                value={value}
                checked={category === value}
                onChange={() => setCategory(value)}
                className="sr-only"
              />
              <CategoryIcon category={value} size={26} />
              <span>
                <span className="block font-bold">{t(`category.${value}`)}</span>
                <span className="block text-sm text-soft">{t(`category.${value}.hint`)}</span>
              </span>
            </label>
          ))}
        </div>
        {errors.category ? <p className="error-text">{t(errors.category)}</p> : null}
        {category === "electrical" ? <ElectricalWarning /> : null}
        {parsed.success ? (
          <p className="help">{t("report.goesTo", { responder: t(`responder.${defaultResponder(parsed.data)}`) })}</p>
        ) : null}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-display text-2xl font-semibold">2. {t("report.step2")}</legend>
        <div>
          <label htmlFor="barangayId" className="label">
            {t("report.barangay")} <span className="font-normal text-soft">({t("report.required")})</span>
          </label>
          <select id="barangayId" name="barangayId" defaultValue="" className="field" aria-invalid={Boolean(errors.barangayId)}>
            <option value="" disabled>
              {t("report.barangay.choose")}
            </option>
            {barangays.map((barangay) => (
              <option key={barangay.id} value={barangay.id}>
                {barangay.name}
              </option>
            ))}
          </select>
          {errors.barangayId ? <p className="error-text">{t(errors.barangayId)}</p> : null}
        </div>
        <p className="help">{t("report.map.help")}</p>
        <PinPicker value={pin} onChange={setPin} invalid={Boolean(errors.pin)} />
        <input type="hidden" name="lat" value={pin?.lat ?? ""} />
        <input type="hidden" name="lng" value={pin?.lng ?? ""} />
        {errors.pin ? <p className="error-text">{t(errors.pin)}</p> : null}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-display text-2xl font-semibold">3. {t("report.step3")}</legend>
        <PhotoField name="photo" label={t("report.photo.add")} error={errors.photo} />
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-display text-2xl font-semibold">4. {t("report.step4")}</legend>
        <label htmlFor="note" className="label">
          {t("report.note.label")}
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          maxLength={NOTE_MAX}
          className="field"
          aria-describedby="note-help"
          aria-invalid={Boolean(errors.note)}
          onChange={(event) => setNoteLength(event.target.value.length)}
        />
        <p id="note-help" className="help">
          {t("report.note.help")} · {t("report.note.count", { n: noteLength })}
        </p>
        {errors.note ? <p className="error-text">{t(errors.note)}</p> : null}
      </fieldset>

      <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
        <Send aria-hidden="true" size={20} />
        {pending ? t("report.submitting") : t("report.submit")}
      </button>
    </form>
  );
}
