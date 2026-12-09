import { describe, expect, it } from "vitest";
import { distanceMeters, inIloilo, isPinNearFix, isUsableFix } from "./geo";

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

describe("isPinNearFix", () => {
  it("accepts a pin close to the phone and rejects a pin in another barangay", () => {
    const fix = { lat: 10.72, lng: 122.56, accuracy: 5 };
    expect(isPinNearFix(fix, { lat: 10.7201, lng: 122.56 })).toBe(true); // about 11 m
    expect(isPinNearFix(fix, { lat: 10.7205, lng: 122.56 })).toBe(false); // about 55 m
    expect(isPinNearFix(fix, { lat: 10.75, lng: 122.56 })).toBe(false); // about 3 km
  });

  it("gives a coarse fix room for its own error", () => {
    const pin = { lat: 10.7203, lng: 122.56 }; // about 33 m away
    expect(isPinNearFix({ lat: 10.72, lng: 122.56, accuracy: 40 }, pin)).toBe(true);
    expect(isPinNearFix({ lat: 10.72, lng: 122.56, accuracy: 5 }, pin)).toBe(false);
  });

  it("accepts a resident inside 15 m of the pin and refuses one outside it", () => {
    // 0.0001 degrees of latitude is about 11 m, so these land at about 11 m and 17 m.
    const pin = { lat: 10.72, lng: 122.56 };
    expect(isPinNearFix({ lat: 10.7201, lng: 122.56, accuracy: 0 }, pin)).toBe(true); // about 11 m
    expect(isPinNearFix({ lat: 10.72013, lng: 122.56, accuracy: 0 }, pin)).toBe(true); // about 14 m
    expect(isPinNearFix({ lat: 10.72015, lng: 122.56, accuracy: 0 }, pin)).toBe(false); // about 17 m
  });

  it("caps the room it gives a very coarse fix", () => {
    const near = { lat: 10.72, lng: 122.5603 }; // about 33 m away
    const far = { lat: 10.72, lng: 122.61 }; // about 5.4 km away
    expect(isPinNearFix({ lat: 10.72, lng: 122.56, accuracy: 900 }, near)).toBe(true);
    // 900 m of accuracy must not buy 900 m of distance.
    expect(isPinNearFix({ lat: 10.72, lng: 122.56, accuracy: 900 }, far)).toBe(false);
    expect(isPinNearFix({ lat: 10.72, lng: 122.56, accuracy: 1_000 }, { lat: 10.7205, lng: 122.56 })).toBe(false); // 55 m
  });
});

describe("isUsableFix", () => {
  it("accepts a phone-quality fix", () => {
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 25 })).toBe(true);
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 90 })).toBe(true);
  });

  it("refuses a fix too coarse to show that a pin 15 m away is right", () => {
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 150 })).toBe(false);
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 1_000 })).toBe(false);
  });
  it("rejects a coarse fix, a missing accuracy and out-of-range numbers", () => {
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: 5_000 })).toBe(false);
    expect(isUsableFix({ lat: 10.72, lng: 122.56, accuracy: Number.NaN })).toBe(false);
    expect(isUsableFix({ lat: 95, lng: 122.56, accuracy: 10 })).toBe(false);
    expect(isUsableFix({ lat: Number.NaN, lng: 122.56, accuracy: 10 })).toBe(false);
  });
});
