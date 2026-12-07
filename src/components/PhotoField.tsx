"use client";
// FEATURE: photos | OWNER: Nizon | STATUS: built
import { useEffect, useId, useRef, useState } from "react";
import { Camera, ImageUp, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { DictionaryKey } from "@/lib/i18n/dictionary";
import { PhotoError, prepareFrame, preparePhoto } from "@/lib/photos/preparePhoto";
import { isUsableFix } from "@/lib/rules/geo";

// Picks a photo, shrinks it in the browser, and puts the result in a hidden field for the form.
// The in-app camera comes first. The file picker is the fallback when a phone has no camera or
// the resident says no: the report still goes through, and staff see which one was used.
// `picker` is off on the resident's report form, which uses the camera only. `location` makes the
// phone's position required: the photo is refused when the browser gives none, so the office
// never has to search for the problem. `onLocated` hands the position to the form, which uses it
// to place the pin.
// The in-app camera needs a secure page (https or localhost). When it cannot start, the
// resident's own camera app opens through a `capture` input, so no report is stuck without
// a photo on a phone that only has its camera app to offer.
export function PhotoField({
  name,
  label,
  error,
  required = true,
  picker = true,
  location = false,
  onLocated,
  onPicked,
  onRemoved,
}: {
  onLocated?: (fix: { lat: number; lng: number }) => void;
  onPicked?: () => void;
  onRemoved?: () => void;
  name: string;
  label: string;
  error?: DictionaryKey;
  required?: boolean;
  picker?: boolean;
  location?: boolean;
}) {
  const t = useT();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const nativeInput = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const shutter = useRef<HTMLButtonElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [data, setData] = useState("");
  const [inApp, setInApp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [starting, setStarting] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  // The phone's own camera app is the fallback when the browser camera cannot start.
  const [native, setNative] = useState(false);
  const [problem, setProblem] = useState<DictionaryKey | null>(null);
  // The browser's own position, read at the shutter. It is required when `location` is on.
  const [fix, setFix] = useState<{ lat: number; lng: number } | null>(null);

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

  // The browser's position. A coarse fix (a laptop on Wi-Fi) says little about where the photo was
  // taken, so it counts as no position. Resolves to null when there is none, never rejects.
  function locate(): Promise<{ lat: number; lng: number } | null> {
    if (!location || !navigator.geolocation) return Promise.resolve(null);
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const found = { lat: coords.latitude, lng: coords.longitude };
          if (!isUsableFix({ ...found, accuracy: coords.accuracy })) return resolve(null);
          setFix(found);
          onLocated?.(found);
          resolve(found);
        },
        // Refused, unavailable or timed out all mean the same thing: no position.
        () => resolve(null),
        { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 },
      );
    });
  }

  // Opens the phone's camera app. A `capture` input is not the gallery, so this stays a camera.
  function openNativeCamera() {
    setProblem(null);
    // Asks for permission now, inside the tap; the answer is checked when the photo comes back.
    void locate();
    nativeInput.current?.click();
  }

  async function openCamera() {
    setProblem(null);
    setNative(false);
    // With the picker on, no camera, or the browser will not give one, means the file picker
    // takes over, never a block. With the picker off, the phone's camera app takes over.
    if (!navigator.mediaDevices?.getUserMedia) {
      if (picker) {
        setProblem("report.photo.noCamera");
        return;
      }
      // Still inside the tap, so the camera app may open at once; the button stays as a retry.
      setNative(true);
      openNativeCamera();
      return;
    }
    setStarting(true);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setCameraOpen(true);
      // Ask for permission as the camera opens, so the prompt is not a surprise at the shutter.
      void locate();
    } catch {
      if (picker) {
        setProblem("report.photo.noCamera");
        return;
      }
      setNative(true);
      setProblem("report.photo.noCameraNoPicker");
    } finally {
      setStarting(false);
    }
  }

  async function shoot() {
    const frame = video.current;
    if (!frame) return;
    let image: string;
    try {
      image = prepareFrame(frame);
    } catch {
      setProblem("report.photo.failed");
      return;
    }
    // The camera may have been open a while: read the position again at the shutter. Without one
    // the photo is not kept, because the office could not tell where it was taken.
    if (location && !(await locate())) {
      setProblem("report.photo.locationNeeded");
      closeCamera();
      return;
    }
    setData(image);
    setInApp(true);
    setProblem(null);
    onPicked?.();
    closeCamera();
  }

  // `fromCamera` marks a photo the phone's camera app took, not a file chosen from the gallery.
  async function pick(file: File | undefined, fromCamera = false) {
    if (!file) return;
    setBusy(true);
    setProblem(null);
    try {
      // The camera app was open a moment ago: read the position, and refuse the photo without one.
      if (location && !(await locate())) {
        setProblem("report.photo.locationNeeded");
        return;
      }
      setData(await preparePhoto(file));
      setInApp(fromCamera);
      onPicked?.();
    } catch (failure) {
      if (!(failure instanceof PhotoError)) throw failure;
      setProblem(failure.reason === "badType" ? "report.photo.badType" : failure.reason === "tooBig" ? "report.photo.tooBig" : "report.photo.failed");
      setData("");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
      if (nativeInput.current) nativeInput.current.value = "";
    }
  }

  function remove() {
    setData("");
    setInApp(false);
    setFix(null);
    setProblem(null);
    onRemoved?.();
  }

  const shown = problem ?? error;
  return (
    <div>
      <p className="label" id={`${id}-label`}>
        {label} {required ? <span className="text-soft">({t("report.required")})</span> : null}
      </p>
      <input type="hidden" name={name} value={data} />
      {/* Staff see whether a camera took the photo or it came from a chosen file. */}
      <input type="hidden" name={`${name}InApp`} value={inApp ? "1" : "0"} />
      {location ? (
        <>
          {/* Only the position is sent; the server keeps the distance and throws the coordinates away. */}
          <input type="hidden" name="photoLat" value={fix ? fix.lat.toFixed(6) : ""} />
          <input type="hidden" name="photoLng" value={fix ? fix.lng.toFixed(6) : ""} />
        </>
      ) : null}
      {data ? (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a data URL */}
          <img src={data} alt="" className="aspect-[4/3] w-full max-w-sm rounded-[var(--radius-housing)] border border-line object-cover" />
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
        {picker ? (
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
        ) : null}
        {/* Only after the in-app camera failed: the phone's camera app still takes the photo. */}
        {!picker && native ? (
          <button type="button" className="btn btn-quiet" onClick={openNativeCamera} disabled={busy}>
            <Camera aria-hidden="true" size={20} />
            {t("report.photo.nativeCamera")}
          </button>
        ) : null}
      </div>
      {picker ? (
        <input
          id={id}
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-label={t("report.photo.choose")}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      ) : (
        // `capture` asks the phone to open its camera, not the photo library.
        <input
          ref={nativeInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-label={t("report.photo.nativeCamera")}
          onChange={(event) => void pick(event.target.files?.[0], true)}
        />
      )}
      <p id={`${id}-help`} className="help">
        {t(location ? "report.photo.helpLocation" : "report.photo.help")}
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
          className="[--focus:var(--color-surface)] fixed inset-0 z-50 flex flex-col gap-3 bg-ink p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") closeCamera();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-surface">
            <p className="nameplate text-xl">{t("report.photo.camera")}</p>
            <button type="button" className="btn border-surface text-surface" onClick={closeCamera}>
              <X aria-hidden="true" size={20} />
              {t("report.photo.close")}
            </button>
          </div>
          <video ref={video} playsInline muted className="min-h-0 w-full flex-1 bg-black object-contain" />
          <button ref={shutter} type="button" className="btn btn-quiet w-full" onClick={() => void shoot()}>
            <Camera aria-hidden="true" size={20} />
            {t("report.photo.shutter")}
          </button>

        </div>
      ) : null}
    </div>
  );
}
