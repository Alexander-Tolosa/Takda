import { describe, expect, it } from "vitest";
import { liveAgeSeconds, splitDuration } from "./clock";

describe("liveAgeSeconds", () => {
  const open = { age_seconds: 100, status: "received" } as const;

  it("adds the whole seconds passed since the server answered", () => {
    expect(liveAgeSeconds(open, 2_999)).toBe(102);
  });

  it("keeps running while acknowledged", () => {
    expect(liveAgeSeconds({ age_seconds: 100, status: "acknowledged" }, 5_000)).toBe(105);
  });

  it("stays stopped once fixed", () => {
    expect(liveAgeSeconds({ age_seconds: 100, status: "fixed" }, 60_000)).toBe(100);
  });

  it("never runs backwards", () => {
    expect(liveAgeSeconds(open, -5_000)).toBe(100);
  });
});

describe("splitDuration", () => {
  it.each([
    [0, { days: 0, hours: 0, minutes: 0, seconds: 0 }],
    [59, { days: 0, hours: 0, minutes: 0, seconds: 59 }],
    [3_600, { days: 0, hours: 1, minutes: 0, seconds: 0 }],
    [90_061, { days: 1, hours: 1, minutes: 1, seconds: 1 }],
    [40 * 86_400, { days: 40, hours: 0, minutes: 0, seconds: 0 }],
  ])("splits %i seconds", (total, parts) => {
    expect(splitDuration(total)).toEqual(parts);
  });
});
