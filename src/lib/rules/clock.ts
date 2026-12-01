import type { PublicReport } from "../schemas/report";

// The server calculates age_seconds. The browser only adds the time that has passed since
// that answer arrived, so a device with the wrong date still shows the right age.
// Measure msSinceFetch with performance.now(), which does not jump when the device clock changes.
export function liveAgeSeconds(
  report: Pick<PublicReport, "age_seconds" | "status">,
  msSinceFetch: number,
): number {
  if (report.status === "fixed") return report.age_seconds;
  return report.age_seconds + Math.max(0, Math.floor(msSinceFetch / 1000));
}

// Numbers only: the words come from the language dictionary.
export function splitDuration(totalSeconds: number) {
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor(totalSeconds / 3_600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
  };
}
