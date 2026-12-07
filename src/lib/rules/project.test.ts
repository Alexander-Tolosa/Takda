import { describe, expect, it } from "vitest";
import { ILOILO_BOX } from "./geo";
import { boxRatio, projectPoint } from "./project";

describe("projectPoint", () => {
  it("puts the north west corner at the top left", () => {
    expect(projectPoint({ lat: ILOILO_BOX.maxLat, lng: ILOILO_BOX.minLng }, ILOILO_BOX)).toEqual({ x: 0, y: 0 });
  });

  it("puts the south east corner at the bottom right", () => {
    expect(projectPoint({ lat: ILOILO_BOX.minLat, lng: ILOILO_BOX.maxLng }, ILOILO_BOX)).toEqual({ x: 1, y: 1 });
  });

  it("keeps north above south", () => {
    const north = projectPoint({ lat: 10.75, lng: 122.55 }, ILOILO_BOX);
    const south = projectPoint({ lat: 10.69, lng: 122.55 }, ILOILO_BOX);
    expect(north.y).toBeLessThan(south.y);
  });
});

describe("boxRatio", () => {
  it("corrects for the shorter degree of longitude", () => {
    expect(boxRatio(ILOILO_BOX)).toBeCloseTo(0.18 / (0.19 * Math.cos((10.71 * Math.PI) / 180)), 6);
  });
});
