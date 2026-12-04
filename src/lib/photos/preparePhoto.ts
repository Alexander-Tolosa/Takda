// FEATURE: photos | OWNER: Nizon | STATUS: built (demo data)
// Runs in the browser: check type and size, then resize to about 1280 px and re-encode as JPEG
// before upload, so a slow connection sends a few hundred kilobytes instead of several megabytes.
import { checkPhoto, fitWithin } from "./fit";

export class PhotoError extends Error {
  constructor(readonly reason: "badType" | "tooBig" | "failed") {
    super(reason);
    this.name = "PhotoError";
  }
}

// One frame from the in-app camera, shrunk and encoded exactly like a chosen file.
export function prepareFrame(source: HTMLVideoElement): string {
  const { width, height } = fitWithin(source.videoWidth, source.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new PhotoError("failed");
  context.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

export async function preparePhoto(file: File): Promise<string> {
  const check = checkPhoto(file);
  if (check !== "ok") throw new PhotoError(check);

  let bitmap: ImageBitmap;
  try {
    // imageOrientation applies the phone's rotation so portrait photos are not sideways.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoError("failed");
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new PhotoError("failed");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}
