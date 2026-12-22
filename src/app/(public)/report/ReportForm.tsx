"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Check, MapPinned, Send } from "lucide-react";
import { LoaderIcon } from "@/components/loader/TakdaLoader";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ElectricalWarning } from "@/components/ElectricalWarning";
import { PhotoField } from "@/components/PhotoField";
import { PinPicker, type Pin } from "@/components/PinPicker";
import { useT } from "@/lib/i18n/client";
import { distanceMeters, inIloilo, isPinNearFix, isUsableFix } from "@/lib/rules/geo";
import { defaultResponder } from "@/lib/rules/responder";
import { ReportCategory } from "@/lib/schemas/report";
import { findBarangay, type FormField, type ReportFormState } from "./actions";
import { sendReport } from "./sendReport";
import { Select } from "@/components/Select";

const NOTE_MAX = 280;
// A still phone still reports its position about once a second. A fix closer than this to the kept
// one is dropped, so standing still does not re-render the form every second.
const FIX_STEP_METERS = 3;
const initial: ReportFormState = { errors: {} };

// Where each error message should send the resident.
const TARGET: Record<FormField, string> = {
  category: "f-category",
  pin: "f-pin",
  photo: "f-photo",
  location: "f-photo",
  note: "note",
  form: "f-send",
};

type Barangay = { id: string; name: string; lat: number; lng: number };

export function ReportForm({ barangays }: { barangays: Barangay[] }) {
  const t = useT();
  const [state, action, pending] = useActionState(sendReport, initial);
  // Everything the resident typed lives in state, so a failed send never empties the form.
  const [category, setCategory] = useState<string>("");
  const [barangayId, setBarangayId] = useState("");
  const [note, setNote] = useState("");
  const [pin, setPin] = useState<Pin | null>(null);
  // The phone's position, watched while the form is open. It places the pin, it goes with the
  // photo, and the pin must stay within 15 m of it.
  const [fix, setFix] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const keptFix = useRef<{ lat: number; lng: number; accuracy: number } | null>(null);
  // Errors the resident has already fixed, for this answer from the server only.
  const [cleared, setCleared] = useState<{ answer: ReportFormState; fields: FormField[] }>({ answer: state, fields: [] });
  const summary = useRef<HTMLDivElement>(null);

  const fixed = cleared.answer === state ? cleared.fields : [];
  const clear = (field: FormField) => setCleared({ answer: state, fields: [...fixed, field] });
  const errors = Object.fromEntries(Object.entries(state.errors).filter(([field]) => !fixed.includes(field as FormField))) as ReportFormState["errors"];
  // List the messages in the order the fields appear on the page.
  const ORDER: FormField[] = ["category", "pin", "photo", "location", "note", "form"];
  const errorList = (Object.entries(errors) as [FormField, NonNullable<ReportFormState["errors"][FormField]>][]).sort(
    ([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b),
  );
  // "Something else" folds the note into step 1, so there are only three steps to announce.
  const steps = category === "other" ? 3 : 4;
  const parsed = ReportCategory.safeParse(category);
  const chosenBarangay = barangays.find((barangay) => barangay.id === barangayId);

  // The barangay the pin is in, kept with its pin so an answer for an older pin is never shown.
  const [located, setLocated] = useState<{ pin: Pin; id: string | null } | null>(null);
  useEffect(() => {
    if (!pin) return;
    let stale = false;
    findBarangay(pin.lat, pin.lng).then(
      (id) => {
        if (!stale) setLocated({ pin, id });
      },
      // Only a preview: with no signal the line stays hidden and sending still works it out.
      (error: unknown) => console.warn("Could not look up the barangay", error),
    );
    return () => {
      stale = true;
    };
  }, [pin]);
  const answer = located && located.pin === pin ? located : null;
  const pinBarangay = barangays.find((barangay) => barangay.id === answer?.id);
  const goesToBarangay = parsed.success && defaultResponder(parsed.data) === "barangay";
  // The browser asks for the phone's location once, as the form opens, and then keeps reading it.
  // So every pin move is checked against where the resident really is, with no second prompt.
  useEffect(() => {
    if (!navigator.geolocation) return;
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const found = { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
        if (!isUsableFix(found)) return;
        // Drop a fix that is within a few metres of the kept one and no more accurate than it.
        const last = keptFix.current;
        if (last && distanceMeters(last, found) < FIX_STEP_METERS && Math.abs(found.accuracy - last.accuracy) < FIX_STEP_METERS) return;
        keptFix.current = found;
        setFix(found);
        // The first good fix puts the pin where the resident is standing, unless they already
        // placed one (rule 14). A position outside Iloilo City is ignored here; the pin rule
        // still applies to the form.
        if (inIloilo(found)) setPin((current) => current ?? { lat: found.lat, lng: found.lng });
      },
      // Refused or unavailable: the photo step still asks, and the server still checks.
      () => {},
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 20_000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, []);
  // A pin further than 15 m from the phone, plus capped room for the phone's accuracy, stops the
  // send. One message serves the warning and the disabled button, so they can never disagree.
  const farMessage =
    pin !== null && fix !== null && !isPinNearFix(fix, pin)
      ? t("report.pin.tooFar", { n: Math.round(distanceMeters(fix, pin)) })
      : null;

  // After a failed send, bring the summary into view and move focus to it for screen readers.
  useEffect(() => {
    if (Object.keys(state.errors).length > 0) summary.current?.focus();
  }, [state]);

  return (
    <form
      // Submit by hand: a form `action` makes React reset every field after the answer, which
      // would empty the barangay choice the resident just made when something else is wrong.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="wo-form"
      noValidate
    >
      {errorList.length > 0 ? (
        <div ref={summary} tabIndex={-1} role="alert" className="m-4 rounded-[var(--radius-housing)] border-2 border-danger bg-danger-tint p-4">
          {/* A failed send or the hourly limit is not a mistake in the form, so it is said plainly. */}
          {errors.form && errorList.length === 1 ? (
            <p className="font-bold">{t(errors.form)}</p>
          ) : (
            <>
              <p className="font-bold">{t("report.errors.title")}</p>
              <ul className="mt-1 list-disc pl-5">
                {errorList.map(([field, key]) => (
                  <li key={field}>
                    <a href={`#${TARGET[field]}`} className="inline-flex min-h-11 items-center text-ink">
                      {t(key)}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}

      <fieldset id="f-category" tabIndex={-1} className="wo-section">
        <legend className="wo-legend">
          <span className="wo-plate">
            <span className="wo-step" aria-hidden="true">1</span>
            {t("report.step1")}
            <span className="wo-stepof sr-only">{t("report.stepOf", { n: 1, total: steps })}</span>
          </span>
        </legend>
        <div className="wo-tiles" role="radiogroup" aria-invalid={Boolean(errors.category)}>
          {ReportCategory.options.map((value) => (
            <label key={value} className="wo-tile" data-selected={category === value}>
              <input
                type="radio"
                name="category"
                value={value}
                checked={category === value}
                onChange={() => {
                  setCategory(value);
                  clear("category");
                }}
                className="sr-only"
              />
              <CategoryIcon category={value} size={24} />
              <span className="wo-tile-name">
                {t(`category.${value}`)}
                {/* The hint stays for screen readers; sighted users get the name and the icon. */}
                <span className="sr-only">{t(`category.${value}.hint`)}</span>
              </span>
              {/* The chosen tile is not told by colour alone: it also shows a check. */}
              {category === value ? <Check aria-hidden="true" size={20} /> : null}
            </label>
          ))}
        </div>
        {errors.category ? <p className="error-text">{t(errors.category)}</p> : null}
        {category === "electrical" ? <ElectricalWarning /> : null}
        {category === "other" ? (
          // "Something else" tells the office nothing by itself, so the details are required here.
          // It is the same note the last step would show, so only one of the two is on the page.
          <div className="mt-4">
            <label htmlFor="note" className="label">
              {t("report.other.label")}
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={NOTE_MAX}
              required
              className="field"
              aria-describedby="note-help"
              aria-invalid={Boolean(errors.note)}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                clear("note");
              }}
            />
            <p id="note-help" className="help">
              {t("report.other.help")} · {t("report.note.count", { n: note.length })}
            </p>
            {errors.note ? <p className="error-text">{t(errors.note)}</p> : null}
          </div>
        ) : null}
        {parsed.success ? (
          <p className="help">{t("report.goesTo", { responder: t(`responder.${defaultResponder(parsed.data)}`) })}</p>
        ) : null}
      </fieldset>

      <fieldset className="wo-section">
        <legend className="wo-legend">
          <span className="wo-plate">
            <span className="wo-step" aria-hidden="true">2</span>
            {t("report.step2")}
            <span className="wo-stepof sr-only">{t("report.stepOf", { n: 2, total: steps })}</span>
          </span>
        </legend>
        <div>
          <label htmlFor="barangayId" className="label">
            {t("report.barangay")}
          </label>
          {/* No name: this only helps place the pin. The pin decides who gets the report. */}
          <Select id="barangayId" value={barangayId} onChange={(event) => setBarangayId(event.target.value)}>
            <option value="" disabled>
              {t("report.barangay.choose")}
            </option>
            {barangays.map((barangay) => (
              <option key={barangay.id} value={barangay.id}>
                {barangay.name}
              </option>
            ))}
          </Select>
        </div>

        <div id="f-pin" tabIndex={-1} className="grid gap-3">
          <p className="help">{t("report.map.help")}</p>
          {chosenBarangay ? (
            // A way to place the pin without a map tap, for keyboards, screen readers and a denied GPS.
            <div>
              <button
                type="button"
                className="btn btn-quiet w-full sm:w-auto"
                onClick={() => {
                  setPin({ lat: chosenBarangay.lat, lng: chosenBarangay.lng });
                  clear("pin");
                }}
              >
                <MapPinned aria-hidden="true" size={20} />
                {t("report.map.centre")}
              </button>
              <p className="help">{t("report.map.centre.help")}</p>
            </div>
          ) : null}
          <PinPicker
            value={pin}
            onChange={(next) => {
              setPin(next);
              clear("pin");
            }}
            invalid={Boolean(errors.pin)}
          />
          {/* Always in the page, so screen readers hear the line when it changes. */}
          <p aria-live="polite" className="font-bold">
            {pinBarangay
              ? t(goesToBarangay ? "report.pin.goesTo" : "report.pin.in", { name: pinBarangay.name })
              : answer && answer.id === null
                ? t("error.outsideCity")
                : null}
          </p>
        </div>
        <input type="hidden" name="lat" value={pin?.lat ?? ""} />
        <input type="hidden" name="lng" value={pin?.lng ?? ""} />
        {errors.pin ? <p className="error-text">{t(errors.pin)}</p> : null}
      </fieldset>

      <fieldset id="f-photo" tabIndex={-1} className="wo-section">
        <legend className="wo-legend">
          <span className="wo-plate">
            <span className="wo-step" aria-hidden="true">3</span>
            {t("report.step3")}
            <span className="wo-stepof sr-only">{t("report.stepOf", { n: 3, total: steps })}</span>
          </span>
        </legend>
        <PhotoField
          name="photo"
          label={t("report.photo.take")}
          error={errors.photo ?? errors.location}
          location
          fix={fix}
          onPicked={() => {
            clear("photo");
            clear("location");
          }}
        />
      </fieldset>

      {category === "other" ? null : (
        <fieldset className="wo-section">
          <legend className="wo-legend">
            <span className="wo-plate">
              <span className="wo-step" aria-hidden="true">4</span>
              {t("report.step4")}
              <span className="wo-stepof sr-only">{t("report.stepOf", { n: 4, total: steps })}</span>
            </span>
          </legend>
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
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              clear("note");
            }}
          />
          <p id="note-help" className="help">
            {t("report.note.help")} · {t("report.note.count", { n: note.length })}
          </p>
          {errors.note ? <p className="error-text">{t(errors.note)}</p> : null}
        </fieldset>
      )}

      {errors.form ? (
        <p role="alert" className="error-text mx-4 mb-3">
          {t(errors.form)}
        </p>
      ) : null}

      <div className="wo-foot">
        {/* A pin away from the phone would let someone file about a place they are not at. */}
        {farMessage ? (
          <p role="alert" className="error-text">
            {farMessage}
          </p>
        ) : null}
        <p className="help max-w-prose">
          {t("report.publicNotice")}{" "}
          {/* A new tab, so reading it does not empty the form. */}
          <a href="/privacy" target="_blank" className="font-bold">{t("report.publicNotice.link")}</a>
        </p>
        <button id="f-send" type="submit" disabled={pending || farMessage !== null} className="btn btn-primary w-full sm:w-auto sm:justify-self-start">
          {pending ? <LoaderIcon /> : <Send aria-hidden="true" size={20} />}
          {pending ? t("report.submitting") : t("report.submit")}
        </button>
      </div>
    </form>
  );
}
