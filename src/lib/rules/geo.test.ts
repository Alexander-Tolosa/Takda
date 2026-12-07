import { describe, expect, it } from "vitest";
import { distanceMeters, inIloilo, isUsableFix } from "./geo";

describe("inIloilo", () => {
  it("accepts a pin in the city and rejects pins outside the box", () => {
    expect(inIloilo({ lat: 10.72, lng: 122.56 })).toBe(true);
    expect(inIloilo({ lat: 14.6, lng: 121.0 })).toBe(false); // Manila
    expect(inIloilo({ lat: 10.72, lng: 123.0 })).toBe(false);
  });
});

describe("distanceMeters", () => {
  it("is zero for the same point", () => {
    expect(distanceMeters({ lat: 10.72, lng: 122.56 }, { lat: 10.72, lng: 122.56 })).toBe(0);
  });

  it("measures about 111 m for 0.001 degrees of latitude", () => {
    const meters = distanceMeters({ lat: 10.72, lng: 122.56 }, { lat: 10.721, lng: 122.56 });
    expect(meters).toBeGreaterThan(110);
    expect(meters).toBeLessThan(112);
  });

  it("shrinks east-west distances with latitude", () => {
    const meters = distanceMeters({ lat: 10.72, lng: 122.56 }, { lat: 10.72, lng: 122.561 });
    expect(meters).toBeGreaterThan(108);
    expect(meters).toBeLessThan(110);
  });

  it("gives the same answer in either direction", () => {
    const a = { lat: 10.7, lng: 122.5 };
    const b = { lat: 10.75, lng: 122.6 };
    expect(distanceMeters(a, b)).toBeCloseTo(distanceMeters(b, a), 6);
  });
});

describe("isUsableFix", () => {
  it("accepts a phone-quality fix", () => {
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 25 })).toBe(true);
  });
  it("rejects a coarse fix, a missing accuracy and out-of-range numbers", () => {
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 5_000 })).toBe(false);
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: Number.NaN })).toBe(false);
    expect(isUsableFix({ lat: 95, lng: 122.56, accuracy: 10 })).toBe(false);
    expect(isUsableFix({ lat: Number.NaN, lng: 122.56, accuracy: 10 })).toBe(false);
  });
});
