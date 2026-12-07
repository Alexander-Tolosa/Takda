// FEATURE: live-clock | OWNER: Alexander | STATUS: built
// Which units a clock shows for a given age. Pure, so the React component and the map pins agree.
import { splitDuration } from "../../lib/rules/clock";

export type RegisterSize = "large" | "row" | "compact" | "live";
export type RegisterUnit = "d" | "h" | "m" | "s";
export type RegisterGroup = {
  unit: RegisterUnit;
  /** The digits to show, as text. */
  text: string;
  /** Hidden below 640 px, so a row stays short on a phone. */
  smUp: boolean;
};

const pad = (n: number) => String(n).padStart(2, "0");

// large: D HH MM SS (seconds only while the clock runs). row: D HH, and MM from 640 px up.
// compact: the largest unit that is not zero, e.g. "2d", "17h", "5m", "40s".
// live: one line, D HH MM SS on every screen, so a visitor can watch it run (the landing map).
export function registerGroups(size: RegisterSize, totalSeconds: number, open: boolean): RegisterGroup[] {
  const { days, hours, minutes, seconds } = splitDuration(totalSeconds);
  if (size === "compact") {
    if (days > 0) return [{ unit: "d", text: String(days), smUp: false }];
    if (hours > 0) return [{ unit: "h", text: String(hours), smUp: false }];
    if (minutes > 0) return [{ unit: "m", text: String(minutes), smUp: false }];
    return [{ unit: "s", text: String(seconds), smUp: false }];
  }
  const groups: RegisterGroup[] = [
    { unit: "d", text: String(days), smUp: false },
    { unit: "h", text: pad(hours), smUp: false },
    { unit: "m", text: pad(minutes), smUp: size === "row" },
  ];
  if ((size === "large" || size === "live") && open) groups.push({ unit: "s", text: pad(seconds), smUp: false });
  return groups;
}
