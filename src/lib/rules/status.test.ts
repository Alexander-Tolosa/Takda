import { describe, expect, it } from "vitest";
import { canMove, nextStatus, STATUS_WORDS } from "./status";

describe("status", () => {
  it.each([
    ["received", "received", false],
    ["received", "acknowledged", true],
    ["received", "fixed", false],
    ["acknowledged", "received", false],
    ["acknowledged", "acknowledged", false],
    ["acknowledged", "fixed", true],
    ["fixed", "received", false],
    ["fixed", "acknowledged", false],
    ["fixed", "fixed", false],
  ] as const)("%s to %s is %s", (from, to, allowed) => {
    expect(canMove(from, to)).toBe(allowed);
  });

  it("offers the one next step, and none after fixed", () => {
    expect(nextStatus("received")).toBe("acknowledged");
    expect(nextStatus("acknowledged")).toBe("fixed");
    expect(nextStatus("fixed")).toBeNull();
  });

  it("uses exactly the three status words", () => {
    expect(STATUS_WORDS).toEqual({ received: "Received", acknowledged: "Acknowledged", fixed: "Fixed" });
  });
});
