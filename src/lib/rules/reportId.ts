// FEATURE: moderation | OWNER: Alexander | STATUS: built
import { z } from "zod";

// People paste a whole link, so the id is picked out of whatever they give.
export function reportIdFrom(text: string): string | null {
  const found = text.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0].toLowerCase();
  return found && z.uuid().safeParse(found).success ? found : null;
}
