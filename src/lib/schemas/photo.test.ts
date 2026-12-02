import { describe, expect, it } from "vitest";
import { PHOTO_MAX_CHARS, PHOTO_PREFIX, PhotoData } from "./photo";

describe("PhotoData", () => {
  it("accepts a small JPEG data URL", () => {
    expect(PhotoData.safeParse(`${PHOTO_PREFIX}AAAA`).success).toBe(true);
  });

  it.each([
    ["another type", "data:image/svg+xml;base64,AAAA"],
    ["a web address", "https://example.com/a.jpg"],
    ["markup after the prefix", `${PHOTO_PREFIX}<script>`],
    ["too large", `${PHOTO_PREFIX}${"A".repeat(PHOTO_MAX_CHARS)}`],
  ])("rejects %s", (_, value) => {
    expect(PhotoData.safeParse(value).success).toBe(false);
  });
});
