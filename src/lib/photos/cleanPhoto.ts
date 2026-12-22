// FEATURE: photos | OWNER: Alexander | STATUS: built
// Server only. Our page draws every photo on a canvas, which drops its metadata, but a hand-made
// request can send any file. Photos are public, so each one is decoded and written again here: the
// camera's metadata (it can hold the exact place and the phone) never reaches the bucket, and a
// file that is not a picture is refused.
import sharp from "sharp";
import { PHOTO_MAX_EDGE } from "./fit";

export class UnreadablePhotoError extends Error {
  constructor() {
    super("unreadable_photo");
    this.name = "UnreadablePhotoError";
  }
}

// A small file can unpack into a huge picture. No phone photo we resized comes near this.
const MAX_PIXELS = 40_000_000;

export async function cleanPhoto(jpeg: Buffer): Promise<Buffer> {
  try {
    return await sharp(jpeg, { limitInputPixels: MAX_PIXELS })
      // Turn it upright first: the turn is written in the metadata that is about to be dropped.
      .rotate()
      .resize(PHOTO_MAX_EDGE, PHOTO_MAX_EDGE, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
  } catch (error) {
    console.warn("Refused a photo that could not be read", error);
    throw new UnreadablePhotoError();
  }
}
