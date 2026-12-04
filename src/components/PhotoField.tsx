"use client";
// FEATURE: photos | OWNER: Nizon | STATUS: built (demo data)
import { useEffect, useId, useRef, useState } from "react";
import { Camera, ImageUp, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { PhotoError, prepareFrame, preparePhoto } from "@/lib/photos/preparePhoto";

// Picks a photo, shrinks it in the browser, and puts the result in a hidden field for the form.
// The in-app camera comes first. The file picker is the fallback when a phone has no camera or
// the resident says no: the report still goes through, and staff see which one was used.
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
  const video = useRef<HTMLVideoElement>(null);
  const shutter = useRef<HTMLButtonElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [data, setData] = useState("");
  const [inApp, setInApp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [problem, setProblem] = useState<DictionaryKey | null>(null);

  // A closed tab must never leave the camera on.
  useEffect(() => {
    return () => {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = null;
    };
  }, []);

  // The preview starts only once the dialog is on screen and the stream exists.
  useEffect(() => {
    const element = video.current;
    if (!cameraOpen || !element || !stream.current) return;
    element.srcObject = stream.current;
    shutter.current?.focus();
    void element.play().catch(() => setProblem("report.photo.failed"));
  }, [cameraOpen]);

  function closeCamera() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setCameraOpen(false);
  }

  async function openCamera() {
    setProblem(null);
    // No camera, or the browser will not give one: the file picker takes over, never a block.
    if (!navigator.mediaDevices?.getUserMedia) {
      setProblem("report.photo.noCamera");
      return;
    }
    setStarting(true);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setCameraOpen(true);
    } catch {
      setProblem("report.photo.noCamera");
    } finally {
      setStarting(false);
    }
  }

  function shoot() {
    const frame = video.current;
    if (!frame) return;
    try {
      setData(prepareFrame(frame));
      setInApp(true);
      setProblem(null);
      onPicked?.();
      closeCamera();
    } catch {
      setProblem("report.photo.failed");
    }
  }

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setProblem(null);
    try {
      setData(await preparePhoto(file));
      setInApp(false);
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

  function remove() {
    setData("");
    setInApp(false);
    setProblem(null);
  }

  const shown = problem ?? error;
  return (
    <div>
      <p className="label" id={`${id}-label`}>
        {label} {required ? <span className="text-soft">({t("report.required")})</span> : null}
      </p>
      <input type="hidden" name={name} value={data} />
      {/* Staff see when the camera did not open and the resident used the file picker instead. */}
      <input type="hidden" name={`${name}InApp`} value={inApp ? "1" : "0"} />
      {data ? (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a data URL */}
          <img src={data} alt="" className="aspect-[4/3] w-full max-w-sm border-2 border-ink object-cover" />
          <button type="button" className="btn btn-quiet" onClick={remove}>
            <X aria-hidden="true" size={18} />
            {t("report.photo.remove")}
          </button>
        </div>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void openCamera()}
          disabled={busy || starting}
          aria-describedby={`${id}-help`}
        >
          <Camera aria-hidden="true" size={20} />
          {starting ? t("report.photo.starting") : data ? t("report.photo.retake") : t("report.photo.take")}
        </button>
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => input.current?.click()}
          disabled={busy}
          aria-describedby={`${id}-help`}
        >
          <ImageUp aria-hidden="true" size={20} />
          {busy ? t("report.photo.working") : t("report.photo.choose")}
        </button>
      </div>
      <input
        id={id}
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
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

      {cameraOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("report.photo.camera")}
          className="fixed inset-0 z-50 flex flex-col gap-3 bg-ink p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeCamera();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-paper">
            <p className="font-display text-xl font-semibold">{t("report.photo.camera")}</p>
            <button type="button" className="btn border-paper" onClick={closeCamera}>
              <X aria-hidden="true" size={20} />
              {t("report.photo.close")}
            </button>
          </div>
          <video ref={video} playsInline muted className="min-h-0 w-full flex-1 bg-black object-contain" />
          <button ref={shutter} type="button" className="btn btn-primary w-full" onClick={shoot}>
            <Camera aria-hidden="true" size={20} />
            {t("report.photo.shutter")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
