import { describe, expect, it } from "vitest";
import { PHOTO_MAX_BYTES, checkPhoto, fitWithin } from "./fit";

describe("fitWithin", () => {
  it("shrinks the longest edge to 1280 and keeps the ratio", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 960, height: 1280 });
  });
  it("never scales a small photo up", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("checkPhoto", () => {
  it("accepts the three allowed types", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) expect(checkPhoto({ type, size: 1000 })).toBe("ok");
  });
  it("rejects other types and oversize files", () => {
    expect(checkPhoto({ type: "image/svg+xml", size: 1000 })).toBe("badType");
    expect(checkPhoto({ type: "application/pdf", size: 1000 })).toBe("badType");
    expect(checkPhoto({ type: "image/jpeg", size: PHOTO_MAX_BYTES + 1 })).toBe("tooBig");
  });
});
