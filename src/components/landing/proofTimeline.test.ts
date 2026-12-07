import { describe, expect, it } from "vitest";
import { ACK, FIXED, proofFrame } from "./proofTimeline";

describe("proofFrame", () => {
  it("starts as a received pothole full of water, with no cones and no patch", () => {
    expect(proofFrame(0)).toEqual({ phase: "received", water: 1, chunks: 1, cones: 0, patch: 0, roller: 0, gloss: 1 });
  });

  it("changes phase at the same stops as the clock", () => {
    expect(proofFrame(ACK - 0.001).phase).toBe("received");
    expect(proofFrame(ACK).phase).toBe("acknowledged");
    expect(proofFrame(FIXED - 0.001).phase).toBe("acknowledged");
    expect(proofFrame(FIXED).phase).toBe("fixed");
  });

  it("sets the cones while the report is acknowledged", () => {
    expect(proofFrame(0.35).cones).toBe(1);
  });

  it("only ever fills the hole, never empties it again", () => {
    let last = 0;
    for (let p = 0; p <= 1; p += 0.01) {
      const { patch } = proofFrame(p);
      expect(patch).toBeGreaterThanOrEqual(last);
      last = patch;
    }
    expect(last).toBe(1);
  });

  it("is finished and still once fixed: nothing moves after FIXED", () => {
    const done = { phase: "fixed", water: 0, chunks: 0, cones: 0, patch: 1, roller: 1, gloss: 0 };
    expect(proofFrame(FIXED)).toEqual(done);
    expect(proofFrame(0.85)).toEqual(done);
    expect(proofFrame(1)).toEqual(done);
  });

  it("clamps progress outside 0 to 1, and treats a bad value as finished", () => {
    expect(proofFrame(-2)).toEqual(proofFrame(0));
    expect(proofFrame(5)).toEqual(proofFrame(1));
    expect(proofFrame(Number.NaN)).toEqual(proofFrame(1));
  });
});
