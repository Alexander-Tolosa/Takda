"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// Shows reports as pins. The map loads only when asked for, so the default list stays light on a slow network.
import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n/client";
import type { ReportStatus } from "@/lib/schemas/report";
import { createMap } from "./map/leafletBase";

export type MapPin = { id: string; lat: number; lng: number; status: ReportStatus; title: string; href: string };

const PIN_COLOR: Record<ReportStatus, string> = {
  received: "bg-marigold",
  acknowledged: "bg-cobalt",
  fixed: "bg-moss",
};

export function ReportMap({ pins, height = "h-[26rem]" }: { pins: MapPin[]; height?: string }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let remove: (() => void) | undefined;
    let cancelled = false;

    createMap(element, () => cancelled).then((created) => {
      if (!created) return;
      const { L, map } = created;
      for (const pin of pins) {
        const icon = L.divIcon({
          className: "",
          html: `<div class="takda-pin ${PIN_COLOR[pin.status]}"><span></span></div>`,
          iconSize: [44, 44],
          iconAnchor: [22, 44],
        });
        // Popup built from DOM nodes, never from HTML strings, so text can never be read as markup.
        const link = document.createElement("a");
        link.href = pin.href;
        link.textContent = pin.title;
        link.className = "font-bold";
        L.marker([pin.lat, pin.lng], { icon, title: pin.title, keyboard: true }).addTo(map).bindPopup(link);
      }
      if (pins.length > 1) map.fitBounds(pins.map((pin) => [pin.lat, pin.lng] as [number, number]), { padding: [32, 32], maxZoom: 16 });
      else if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 16);
      remove = () => map.remove();
    });

    return () => {
      cancelled = true;
      remove?.();
    };
  }, [pins]);

  return <div ref={ref} role="region" aria-label={t("board.mapLabel")} className={`w-full ${height} border-2 border-ink bg-paper`} />;
}
