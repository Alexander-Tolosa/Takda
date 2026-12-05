// FEATURE: photos | OWNER: Alexander | STATUS: built
// The public address of a stored photo. The bucket is public on purpose: proof photos are public.
export const PHOTO_BUCKET = "report-photos";

export function photoUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set");
  return `${base}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}
