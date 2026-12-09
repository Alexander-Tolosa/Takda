import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { differenceHash, photoHash } from "./photoHash";

const bitsApart = (a: string, b: string) => [...(BigInt(`0x${a}`) ^ BigInt(`0x${b}`)).toString(2)].filter((bit) => bit === "1").length;

// A noisy gradient with a few bright blocks: enough structure for the hash to tell images apart.
async function picture(seed: number, width = 640, height = 480): Promise<Buffer> {
  const raw = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const block = (Math.floor(x / 80) * 7 + Math.floor(y / 60) * 13 + seed * 31) % 11;
      const value = (block * 23 + ((x * seed) % 17)) % 256;
      raw.fill(value, (y * width + x) * 3, (y * width + x) * 3 + 3);
    }
  }
  return sharp(raw, { raw: { width, height, channels: 3 } }).jpeg({ quality: 90 }).toBuffer();
}

describe("differenceHash", () => {
  it("is 16 hex characters", () => {
    expect(differenceHash(new Uint8Array(72).map((_, i) => i * 3))).toMatch(/^[0-9a-f]{16}$/);
  });

  it("sets a bit when a pixel is brighter than its right-hand neighbour", () => {
    expect(differenceHash(new Uint8Array(72).fill(10))).toBe("0000000000000000");
    // Strictly falling rows: every comparison is true.
    const falling = new Uint8Array(72).map((_, i) => 100 - (i % 9));
    expect(differenceHash(falling)).toBe("ffffffffffffffff");
  });

  it("refuses the wrong number of pixels", () => {
    expect(() => differenceHash(new Uint8Array(10))).toThrow(RangeError);
  });
});

describe("photoHash", () => {
  it("gives a recompressed, resized copy a hash within 6 bits", async () => {
    const original = await picture(3);
    const copy = await sharp(original).resize(320).jpeg({ quality: 50 }).toBuffer();
    expect(bitsApart((await photoHash(original))!, (await photoHash(copy))!)).toBeLessThanOrEqual(6);
  });

  it("gives different pictures hashes more than 6 bits apart", async () => {
    expect(bitsApart((await photoHash(await picture(3)))!, (await photoHash(await picture(5)))!)).toBeGreaterThan(6);
  });

  it("returns null for a file that is not an image", async () => {
    const quiet = console.error;
    console.error = () => {};
    try {
      expect(await photoHash(Buffer.from("not a jpeg"))).toBeNull();
    } finally {
      console.error = quiet;
    }
  });
});
