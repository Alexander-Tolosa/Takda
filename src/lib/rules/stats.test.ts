import { describe, expect, it } from "vitest";
import { describeDays, median } from "./stats";

describe("describeDays", () => {
  it("shows hours under one day, at least one hour", () => {
    expect(describeDays(0.4)).toEqual({ unit: "hours", n: 10 });
    expect(describeDays(0.01)).toEqual({ unit: "hours", n: 1 });
  });
  it("keeps days from one day up", () => {
    expect(describeDays(1)).toEqual({ unit: "days", n: 1 });
    expect(describeDays(3.6)).toEqual({ unit: "days", n: 3.6 });
  });
});

describe("median", () => {
  it("is null for no values", () => {
    expect(median([])).toBeNull();
  });

  it("takes the middle value of an odd count", () => {
    expect(median([5, 1, 3])).toBe(3);
  });

  it("averages the two middle values of an even count", () => {
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("does not change the input", () => {
    const values = [3, 1, 2];
    median(values);
    expect(values).toEqual([3, 1, 2]);
  });
});
