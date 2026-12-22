// FEATURE: moderation | OWNER: Alexander | STATUS: built
// Server only. The public bucket serves a photo to anyone who has its address, so hiding it in the
// database is not enough: its file moves to a private bucket, and back when it is restored.
import { z } from "zod";
import { createAdminClient } from "../supabase/server";
import { PHOTO_BUCKET } from "./photoUrl";

export const HIDDEN_BUCKET = "hidden-photos";
const LINK_SECONDS = 300;

const Misplaced = z.array(z.object({ path: z.string(), make_public: z.boolean() }));

async function misplaced() {
  const { data, error } = await createAdminClient().rpc("photos_out_of_place");
  if (error) throw new Error(`Could not list the photos to move: ${error.message}`);
  return Misplaced.parse(data);
}

export const countMisplacedPhotos = async (): Promise<number> => (await misplaced()).length;

// Moves every file that is in the wrong bucket. The database works the list out from what is hidden
// now, so a failed move stays on the list and calling this again is the retry. Never throws: what was
// hidden or withdrawn stays so in the database whether or not its file has moved yet.
export async function movePhotos(): Promise<{ done: boolean }> {
  try {
    const storage = createAdminClient().storage;
    let done = true;
    for (const { path, make_public } of await misplaced()) {
      const [from, to] = make_public ? [HIDDEN_BUCKET, PHOTO_BUCKET] : [PHOTO_BUCKET, HIDDEN_BUCKET];
      const { error } = await storage.from(from).move(path, path, { destinationBucket: to });
      if (error) {
        console.error("Could not move a photo", error);
        done = false;
      }
    }
    return { done };
  } catch (error) {
    console.error("Could not move the photos", error);
    return { done: false };
  }
}

// A short-lived address for an administrator, wherever the file is now. Null when it cannot be found.
export async function privatePhotoUrl(path: string): Promise<string | null> {
  const storage = createAdminClient().storage;
  for (const bucket of [HIDDEN_BUCKET, PHOTO_BUCKET]) {
    const { data } = await storage.from(bucket).createSignedUrl(path, LINK_SECONDS);
    if (data) return data.signedUrl;
  }
  return null;
}
