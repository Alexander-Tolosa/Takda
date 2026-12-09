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

// The camera's own position, read when the resident takes the report photo. GPS drifts indoors
// and the resident may photograph from across the road, so this is a hint for staff.
export const PHOTO_NEAR_PIN_METERS = 150;

// How far the pin may be from the phone's position when the photo is taken: 15 m. A resident who is
// further away must move the pin.
export const PIN_MAX_DISTANCE_METERS = 15;

// The phone's own accuracy counts as room for error. Standing on the pin, a fix that is only good
// to 20 m can still measure 20 m off, so the 15 m is added to the accuracy instead of being judged
// against the middle of the error circle. The room is capped, so a coarse fix cannot buy distance.
export const PIN_ACCURACY_SLACK_METERS = 30;

export function isPinNearFix({ lat, lng, accuracy }: Point & { accuracy: number }, pin: Point): boolean {
  return (
    distanceMeters({ lat, lng }, pin) <=
    PIN_MAX_DISTANCE_METERS + Math.min(accuracy, PIN_ACCURACY_SLACK_METERS)
  );
}

// A fix this imprecise (say, a laptop on Wi-Fi, or a phone indoors with only a rough reading) cannot
// show that a pin 15 m away is right, so it counts as no position and the report is refused.
export const PHOTO_MAX_ACCURACY_METERS = 100;

// Filing a report needs the phone's position, so the office does not have to search for the
// problem. A position with no accuracy figure, or a very coarse one, is treated as no position.
export function isUsableFix({ lat, lng, accuracy }: Point & { accuracy: number }): boolean {
  return (
    Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180 &&
    Number.isFinite(accuracy) && accuracy <= PHOTO_MAX_ACCURACY_METERS
  );
}
