"use client";
// FEATURE: live-clock | OWNER: Nizon | STATUS: built
// The server decides the age. The clock only adds the time that has passed since the page arrived,
// measured with performance.now() so a wrong device date cannot change it. It is drawn as a Register.
import type { PublicReport } from "@/lib/schemas/report";
import { Register } from "./register/Register";

// The shared 1 second timer lives in register/tickStore.ts; it is exported here so other code can
// subscribe without React.
export { liveAgeFromTick, serverTickSecond, subscribeTick, tickSecond } from "./register/tickStore";

type Props = {
  report: Pick<PublicReport, "age_seconds" | "status">;
  size?: "large" | "row";
};

export function LiveClock({ report, size = "row" }: Props) {
  return <Register report={report} size={size} />;
}
