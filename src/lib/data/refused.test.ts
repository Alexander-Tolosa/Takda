import { describe, expect, it } from "vitest";
import { wasRefused } from "./refused";

describe("wasRefused", () => {
  it.each(["P0001", "22P02", "23514", "42501"])("is true for a database refusal: %s", (code) => {
    expect(wasRefused({ code })).toBe(true);
  });

  it.each([undefined, "", "08006", "57014", "PGRST000"])("is false when the outcome is unknown: %s", (code) => {
    expect(wasRefused({ code })).toBe(false);
  });
});
