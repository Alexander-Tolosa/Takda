"use client";
// FEATURE: report-filing | OWNER: Nizon | STATUS: built
// Lets a resident drop one pin. Tapping the map or using the phone's location both end in onChange.
import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { inIloilo } from "@/lib/rules/geo";
import { createMap } from "./map/leafletBase";
import type * as Leaflet from "leaflet";

export type Pin = { lat: number; lng: number };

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
    const icon = state.L.divIcon({
      className: "",
      html: '<div class="takda-pin bg-cobalt"><span></span></div>',
      iconSize: [44, 44],
      iconAnchor: [22, 44],
    });
    if (state.marker) state.marker.setLatLng([value.lat, value.lng]);
    else state.marker = state.L.marker([value.lat, value.lng], { icon, keyboard: false }).addTo(state.map);
    state.map.setView([value.lat, value.lng], Math.max(state.map.getZoom(), 16));
  }, [value]);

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
      <div
        ref={ref}
        role="application"
        aria-label={t("report.map.help")}
        aria-invalid={invalid}
        className={`h-72 w-full border-2 bg-paper sm:h-96 ${invalid ? "border-brick" : "border-ink"}`}
      />
      <p className="help" aria-live="polite">
        {value ? t("report.map.pin", { lat: value.lat.toFixed(5), lng: value.lng.toFixed(5) }) : t("report.map.none")}
      </p>
      {message ? (
        <p role="alert" className="error-text">
          {message}
        </p>
      ) : null}
    </div>
  );
}
