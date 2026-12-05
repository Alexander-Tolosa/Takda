const EARTH_RADIUS_METERS = 6_371_000;

export type Point = { lat: number; lng: number };

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// Haversine: accurate to well under a metre at the 30 m scale used for duplicate checks.
export function distanceMeters(a: Point, b: Point): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

// Rough box around Iloilo City. Keep in step with ReportInput in src/lib/schemas/report.ts.
export const ILOILO_BOX = { minLat: 10.62, maxLat: 10.8, minLng: 122.45, maxLng: 122.64 } as const;

export function inIloilo({ lat, lng }: Point): boolean {
  return lat >= ILOILO_BOX.minLat && lat <= ILOILO_BOX.maxLat && lng >= ILOILO_BOX.minLng && lng <= ILOILO_BOX.maxLng;
}

// Same limit as the database rule: reports this close, in the same category, are one problem.
export const DUPLICATE_RADIUS_METERS = 30;

// A pin this far from the centre of the barangay the resident chose is still accepted. GPS can
// drift indoors, or the resident may pick the wrong barangay, so staff see a warning, never a block.
export const FAR_FROM_CENTRE_METERS = 500;

export function farFromPin(pin: Point, centre: Point): boolean {
  return distanceMeters(pin, centre) > FAR_FROM_CENTRE_METERS;
}

// The camera's own position, read when the resident takes the report photo. GPS drifts indoors
// and the resident may photograph from across the road, so this is a hint for staff, never a block.
export const PHOTO_NEAR_PIN_METERS = 150;

// A fix this imprecise (say, a laptop on Wi-Fi) says little about where the photo was taken.
export const PHOTO_MAX_ACCURACY_METERS = 1_000;

// Filing a report needs the phone's position, so the office does not have to search for the
// problem. A position with no accuracy figure, or a very coarse one, is treated as no position.
export function isUsableFix({ lat, lng, accuracy }: Point & { accuracy: number }): boolean {
  return (
    Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180 &&
    Number.isFinite(accuracy) && accuracy <= PHOTO_MAX_ACCURACY_METERS
  );
}
