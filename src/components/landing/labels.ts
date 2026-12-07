// FEATURE: public-board | OWNER: Deghne | STATUS: built
// Which hero pins get a clock label. Pins sit on real streets, so two old reports close together
// would print their labels on top of each other. Longest waits go first, and a label that would
// overlap one already placed is skipped. Positions are fractions of the drawn city (0 to 1).

export type LabelBox = { w: number; h: number };

// A label's size on the drawn city, measured on the built page: the city is drawn much smaller on
// a phone, so the same label covers more of it.
export const WIDE_LABEL: LabelBox = { w: 0.09, h: 0.04 };
export const NARROW_LABEL: LabelBox = { w: 0.19, h: 0.11 };

// A label sits centred above its pin: x from x - w/2 to x + w/2, y from y - h to y.
function overlaps(a: { x: number; y: number }, b: { x: number; y: number }, box: LabelBox): boolean {
  return Math.abs(a.x - b.x) < box.w && Math.abs(a.y - b.y) < box.h;
}

export function pickLabels(points: readonly { x: number; y: number }[], max: number, box: LabelBox): Set<number> {
  const placed: number[] = [];
  for (const [index, point] of points.entries()) {
    if (placed.length >= max) break;
    if (placed.every((other) => !overlaps(point, points[other], box))) placed.push(index);
  }
  return new Set(placed);
}
