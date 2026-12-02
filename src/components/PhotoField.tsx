"use client";
// FEATURE: photos | OWNER: Nizon | STATUS: built (demo data)
import { useId, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { PhotoError, preparePhoto } from "@/lib/photos/preparePhoto";

// Picks a photo, shrinks it in the browser, and puts the result in a hidden field for the form.
export function PhotoField({
  name,
  label,
  error,
  required = true,
  onPicked,
}: {
  onPicked?: () => void;
  name: string;
  label: string;
  error?: DictionaryKey;
  required?: boolean;
}) {
  const t = useT();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [data, setData] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<DictionaryKey | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setProblem(null);
    try {
      setData(await preparePhoto(file));
      onPicked?.();
    } catch (failure) {
      if (!(failure instanceof PhotoError)) throw failure;
      setProblem(failure.reason === "badType" ? "report.photo.badType" : failure.reason === "tooBig" ? "report.photo.tooBig" : "report.photo.failed");
      setData("");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const shown = problem ?? error;
  return (
    <div>
      <p className="label" id={`${id}-label`}>
        {label} {required ? <span className="text-soft">({t("report.required")})</span> : null}
      </p>
      <input type="hidden" name={name} value={data} />
      {data ? (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a data URL */}
          <img src={data} alt="" className="aspect-[4/3] w-full max-w-sm border-2 border-ink object-cover" />
          <button type="button" className="btn btn-quiet" onClick={() => setData("")}>
            <X aria-hidden="true" size={18} />
            {t("report.photo.remove")}
          </button>
        </div>
      ) : null}
      <label
        htmlFor={id}
        className={`btn btn-quiet mt-2 w-full sm:w-auto ${busy ? "opacity-50" : ""}`}
      >
        <Camera aria-hidden="true" size={20} />
        {busy ? t("report.photo.working") : data ? t("report.photo.change") : t("report.photo.add")}
      </label>
      <input
        id={id}
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        aria-describedby={`${id}-help`}
        onChange={(event) => void pick(event.target.files?.[0])}
      />
      <p id={`${id}-help`} className="help">
        {t("report.photo.help")}
      </p>
      {shown ? (
        <p role="alert" className="error-text">
          {t(shown)}
        </p>
      ) : null}
    </div>
  );
}
