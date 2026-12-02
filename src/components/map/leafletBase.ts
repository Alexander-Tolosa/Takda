// FEATURE: report-filing | OWNER: Nizon | STATUS: built
// Shared by the board map and the pin picker. Leaflet needs the browser, so it is loaded on demand.
import type * as Leaflet from "leaflet";
import { ILOILO_BOX } from "@/lib/rules/geo";

// The service-area box, so the map cannot wander out of it.
export const ILOILO_BOUNDS: [[number, number], [number, number]] = [
  [ILOILO_BOX.minLat, ILOILO_BOX.minLng],
  [ILOILO_BOX.maxLat, ILOILO_BOX.maxLng],
];
export const ILOILO_CENTER: [number, number] = [10.7202, 122.5621];

// Returns null if the caller went away while Leaflet was loading (React runs effects twice in
// development), so a map is never created twice on the same element.
export async function createMap(
  element: HTMLElement,
  isCancelled: () => boolean,
): Promise<{ L: typeof Leaflet; map: Leaflet.Map } | null> {
  const L = await import("leaflet");
  if (isCancelled()) return null;
  const map = L.map(element, { center: ILOILO_CENTER, zoom: 13, minZoom: 11, maxBounds: ILOILO_BOUNDS, maxBoundsViscosity: 0.8 });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    // Required credit for OpenStreetMap data.
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  }).addTo(map);
  return { L, map };
}
