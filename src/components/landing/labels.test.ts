import { describe, expect, it } from "vitest";
import { pickLabels } from "./labels";

const box = { w: 0.1, h: 0.05 };

describe("pickLabels", () => {
  it("labels the longest waits first, up to the limit", () => {
    const points = [{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.5 }, { x: 0.9, y: 0.9 }];
    expect([...pickLabels(points, 2, box)]).toEqual([0, 1]);
  });

  it("skips a pin whose label would cover one already placed", () => {
    const points = [{ x: 0.5, y: 0.5 }, { x: 0.55, y: 0.52 }, { x: 0.8, y: 0.2 }];
    expect([...pickLabels(points, 3, box)]).toEqual([0, 2]);
  });

  it("keeps labels that are side by side but far enough apart", () => {
    const points = [{ x: 0.5, y: 0.5 }, { x: 0.61, y: 0.5 }, { x: 0.5, y: 0.56 }];
    expect([...pickLabels(points, 3, box)]).toEqual([0, 1, 2]);
  });

  it("labels nothing when there are no pins", () => {
    expect(pickLabels([], 4, box).size).toBe(0);
  });
});
