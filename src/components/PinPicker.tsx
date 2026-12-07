"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built
// Lets a resident drop one pin. Tapping the map or using the phone's location both end in onChange.
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, LocateFixed } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { inIloilo } from "@/lib/rules/geo";
import { createRegisterElement } from "./register/registerDom";
import { createMap } from "./map/leafletBase";
import type * as Leaflet from "leaflet";

export type Pin = { lat: number; lng: number };

const NUDGE = 0.0002; // degrees, about 22 m

function NudgeButton({ label, icon, onPress }: { label: string; icon: ReactNode; onPress: () => void }) {
  return (
    <button type="button" onClick={onPress} className="btn btn-quiet px-0" aria-label={label}>
      {icon}
    </button>
  );
}

export function PinPicker({ value, onChange, invalid }: { value: Pin | null; onChange: (pin: Pin) => void; invalid: boolean }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{ L: typeof Leaflet; map: Leaflet.Map; marker: Leaflet.Marker | null } | null>(null);
  const onChangeRef = useRef(onChange);
  const [message, setMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const accept = (pin: Pin) => {
    if (!inIloilo(pin)) {
      setMessage(t("report.map.outside"));
      return;
    }
    setMessage(null);
    onChangeRef.current(pin);
  };
  const acceptRef = useRef(accept);
  useEffect(() => {
    acceptRef.current = accept;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let cancelled = false;
    createMap(element, () => cancelled).then((created) => {
      if (!created) return;
      const { L, map } = created;
      mapRef.current = { L, map, marker: null };
      map.on("click", (event: Leaflet.LeafletMouseEvent) => acceptRef.current({ lat: event.latlng.lat, lng: event.latlng.lng }));
    });
    return () => {
      cancelled = true;
      mapRef.current?.map.remove();
      mapRef.current = null;
    };
  }, []);

  // Keep the marker in step with the chosen pin.
  useEffect(() => {
    const state = mapRef.current;
    if (!state || !value) return;
    // The pin is a small register at 0 in the Received seal colour, on a short stem. It is built from
    // DOM nodes (no HTML strings) and is not ticking: the real clock starts when the report is filed.
    const holder = document.createElement("div");
    holder.className = "pp-pin";
    const { el } = createRegisterElement({
      ageSeconds: 0,
      status: "received",
      labels: { d: t("clock.d"), h: t("clock.h"), m: t("clock.m"), s: t("clock.s") },
      compact: true,
    });
    const stem = document.createElement("span");
    stem.className = "pp-stem";
    holder.append(el, stem);
    const icon = state.L.divIcon({ className: "", html: holder, iconSize: [64, 64], iconAnchor: [32, 64] });
    if (state.marker) state.marker.setLatLng([value.lat, value.lng]);
    else state.marker = state.L.marker([value.lat, value.lng], { icon, keyboard: false }).addTo(state.map);
    state.map.setView([value.lat, value.lng], Math.max(state.map.getZoom(), 16));
  }, [value, t]);

  const locate = () => {
    if (!navigator.geolocation) {
      setMessage(t("report.map.denied"));
      return;
    }
    setLocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        accept({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => {
        setLocating(false);
        setMessage(t("report.map.denied"));
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div>
      <button type="button" onClick={locate} disabled={locating} className="btn btn-quiet mb-3 w-full sm:w-auto">
        <LocateFixed aria-hidden="true" size={20} />
        {locating ? t("report.map.locating") : t("report.map.locate")}
      </button>
      {/* The border lives on a wrapper: Leaflet adds its own classes to the inner element, and a
          className that changes here would make React wipe them (the map then loses its styles). */}
      <div className={`pp-frame ${invalid ? "pp-invalid" : ""}`}>
        <div ref={ref} role="application" aria-label={t("report.map.help")} className="h-72 w-full sm:h-96" />
        {/* A reticle to aim with until the pin is placed. It is decoration; taps pass through it. */}
        {value ? null : <span aria-hidden="true" className="pp-reticle" />}
      </div>
      <p className="help" aria-live="polite">
        {value ? t("report.map.pin", { lat: value.lat.toFixed(5), lng: value.lng.toFixed(5) }) : t("report.map.none")}
      </p>
      {value ? (
        // A keyboard and screen-reader path to adjust the pin: each press moves it about 20 m.
        <div role="group" aria-label={t("report.map.nudge")} className="mt-2 grid w-48 grid-cols-3 gap-1">
          <span />
          <NudgeButton label={t("report.map.north")} icon={<ArrowUp aria-hidden="true" size={20} />} onPress={() => accept({ lat: value.lat + NUDGE, lng: value.lng })} />
          <span />
          <NudgeButton label={t("report.map.west")} icon={<ArrowLeft aria-hidden="true" size={20} />} onPress={() => accept({ lat: value.lat, lng: value.lng - NUDGE })} />
          <NudgeButton label={t("report.map.south")} icon={<ArrowDown aria-hidden="true" size={20} />} onPress={() => accept({ lat: value.lat - NUDGE, lng: value.lng })} />
          <NudgeButton label={t("report.map.east")} icon={<ArrowRight aria-hidden="true" size={20} />} onPress={() => accept({ lat: value.lat, lng: value.lng + NUDGE })} />
        </div>
      ) : null}
      {message ? (
        <p role="alert" className="error-text">
          {message}
        </p>
      ) : null}
    </div>
  );
}
