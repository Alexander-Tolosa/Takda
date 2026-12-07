import { describe, expect, it } from "vitest";
import { registerGroups, wheelPosition } from "./registerModel";

const texts = (size: "large" | "row" | "compact", seconds: number, open = true) =>
  registerGroups(size, seconds, open).map((g) => `${g.text}${g.unit}`);

describe("registerGroups", () => {
  it("shows days, hours, minutes and seconds on the large register while open", () => {
    expect(texts("large", 2 * 86_400 + 4 * 3_600 + 5 * 60 + 9)).toEqual(["2d", "04h", "05m", "09s"]);
  });
  it("drops the seconds once the clock has stopped", () => {
    expect(texts("large", 3_700, false)).toEqual(["0d", "01h", "01m"]);
  });
  it("keeps the minutes on the row but hides them on a phone", () => {
    const groups = registerGroups("row", 3_700, true);
    expect(groups.map((g) => g.unit)).toEqual(["d", "h", "m"]);
    expect(groups.map((g) => g.smUp)).toEqual([false, false, true]);
  });
  it("shows only the largest non-zero unit when compact", () => {
    expect(texts("compact", 2 * 86_400 + 100)).toEqual(["2d"]);
    expect(texts("compact", 17 * 3_600 + 100)).toEqual(["17h"]);
    expect(texts("compact", 5 * 60 + 3)).toEqual(["5m"]);
    expect(texts("compact", 40)).toEqual(["40s"]);
  });
});

describe("wheelPosition", () => {
  it("rolls 9 forward onto the spare 0 and every other change straight to the digit", () => {
    expect(wheelPosition(9, 0)).toBe(10);
    expect(wheelPosition(3, 4)).toBe(4);
    expect(wheelPosition(0, 1)).toBe(1);
  });
});
