import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanPhoto, UnreadablePhotoError } from "./cleanPhoto";

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#888" } });

describe("cleanPhoto", () => {
  beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {}));
  afterEach(() => void vi.restoreAllMocks());

  it("drops the camera's metadata", async () => {
    const tagged = await picture(400, 300).withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitude: "10/1 43/1 0/1" } }).jpeg().toBuffer();
    expect((await sharp(tagged).metadata()).exif).toBeDefined();
    expect((await sharp(await cleanPhoto(tagged)).metadata()).exif).toBeUndefined();
  });

  it("turns a sideways photo upright before the metadata goes", async () => {
    const sideways = await picture(400, 300).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    expect(await sharp(await cleanPhoto(sideways)).metadata()).toMatchObject({ format: "jpeg", width: 300, height: 400 });
  });

  it("shrinks a large photo and never enlarges a small one", async () => {
    expect(await sharp(await cleanPhoto(await picture(4000, 3000).jpeg().toBuffer())).metadata()).toMatchObject({ width: 1280, height: 960 });
    expect(await sharp(await cleanPhoto(await picture(200, 100).jpeg().toBuffer())).metadata()).toMatchObject({ width: 200, height: 100 });
  });

  it("refuses a file that is not a picture, and one that is cut short", async () => {
    await expect(cleanPhoto(Buffer.from("not a photo"))).rejects.toBeInstanceOf(UnreadablePhotoError);
    const whole = await picture(400, 300).jpeg().toBuffer();
    await expect(cleanPhoto(whole.subarray(0, 60))).rejects.toBeInstanceOf(UnreadablePhotoError);
  });
});
