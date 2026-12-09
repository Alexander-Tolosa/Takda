// FEATURE: photos | OWNER: Alexander | STATUS: built
// Server only. A difference hash: shrink the photo to 9 x 8 grey pixels and record whether each
// pixel is brighter than its right-hand neighbour. Recompressed or resized copies of one photo
// differ in only a few of the 64 bits; different photos differ in many. The database compares the
// hashes (photo_hash_seen), so there is no comparison code here. This is plain arithmetic, not AI.
import sharp from "sharp";

const COLUMNS = 9;
const ROWS = 8;

// Turns 72 grey pixels (9 per row, 8 rows) into 64 bits, written as 16 hex characters.
export function differenceHash(pixels: Uint8Array): string {
  if (pixels.length !== COLUMNS * ROWS) throw new RangeError("expected 72 pixels");
  let hex = "";
  for (let first = 0; first < 64; first += 4) {
    let nibble = 0;
    for (let bit = first; bit < first + 4; bit++) {
      const row = Math.floor(bit / (COLUMNS - 1));
      const column = bit % (COLUMNS - 1);
      const here = pixels[row * COLUMNS + column];
      const next = pixels[row * COLUMNS + column + 1];
      nibble = (nibble << 1) | (here > next ? 1 : 0);
    }
    hex += nibble.toString(16);
  }
  return hex;
}

// Null when the file cannot be decoded: the photo is then stored but not checked, because this
// rule flags and never blocks.
export async function photoHash(jpeg: Buffer): Promise<string | null> {
  try {
    const pixels = await sharp(jpeg).greyscale().resize(COLUMNS, ROWS, { fit: "fill" }).raw().toBuffer();
    return differenceHash(pixels);
  } catch (error) {
    console.error("Could not hash a photo", error);
    return null;
  }
}
