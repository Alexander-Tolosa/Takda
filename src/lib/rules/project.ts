// FEATURE: public-board | OWNER: Deghne | STATUS: built
// Places a coordinate on the landing page's city drawing. The pins and scripts/city-lines.mjs both use
// it, so a report lands on the same street the drawing shows. No imports: the script loads this file
// straight into Node.
type Box = { minLat: number; maxLat: number; minLng: number; maxLng: number };

// A degree of longitude is shorter than a degree of latitude away from the equator. Scaling by the
// cosine of the middle latitude keeps the drawing from looking stretched sideways.
const lngScale = (box: Box) => Math.cos((((box.minLat + box.maxLat) / 2) * Math.PI) / 180);

/** Height of the drawing divided by its width. */
export function boxRatio(box: Box): number {
  return (box.maxLat - box.minLat) / ((box.maxLng - box.minLng) * lngScale(box));
}

/** Position as fractions of the drawing: 0,0 is the top left (north west) corner. */
export function projectPoint({ lat, lng }: { lat: number; lng: number }, box: Box): { x: number; y: number } {
  return {
    x: (lng - box.minLng) / (box.maxLng - box.minLng),
    y: (box.maxLat - lat) / (box.maxLat - box.minLat),
  };
}
