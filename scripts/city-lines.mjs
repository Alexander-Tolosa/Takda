// Draws the landing page's city: streets and water of Iloilo City from OpenStreetMap, as three small
// SVG files in public/landing/. Run once with `node scripts/city-lines.mjs` (Node 22.18 or newer); the
// output is committed, so the app never calls this API. Data © OpenStreetMap contributors, ODbL.
import { mkdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { ILOILO_BOX } from "../src/lib/rules/geo.ts";
import { boxRatio, projectPoint } from "../src/lib/rules/project.ts";

const WIDTH = 2000;
const HEIGHT = Math.round(WIDTH * boxRatio(ILOILO_BOX));
const OUT = new URL("../public/landing/", import.meta.url);

const bbox = `${ILOILO_BOX.minLat},${ILOILO_BOX.minLng},${ILOILO_BOX.maxLat},${ILOILO_BOX.maxLng}`;
const query = `[out:json][timeout:120];
(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"](${bbox});
  way["waterway"~"^(river|stream|canal)$"](${bbox});
  way["natural"="coastline"](${bbox});
);
out geom;`;

const response = await fetch("https://overpass-api.de/api/interpreter", {
  method: "POST",
  headers: { "User-Agent": "city-lines-script", "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ data: query }),
});
if (!response.ok) throw new Error(`Overpass answered ${response.status}`);
const { elements } = await response.json();

// Ramer-Douglas-Peucker: drop points that sit closer than `tolerance` to the line around them.
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  let far = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const distance = ax === bx && ay === by ? Math.hypot(px - ax, py - ay) : Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
    if (distance > far) {
      far = distance;
      index = i;
    }
  }
  if (far <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

// Whole numbers and relative moves keep the files small.
function toPath(way, tolerance) {
  const points = simplify(
    way.geometry.map((node) => {
      const { x, y } = projectPoint({ lat: node.lat, lng: node.lon }, ILOILO_BOX);
      return [Math.round(x * WIDTH), Math.round(y * HEIGHT)];
    }),
    tolerance,
  );
  let [lastX, lastY] = points[0];
  let path = `M${lastX} ${lastY}`;
  for (const [x, y] of points.slice(1)) {
    path += `l${x - lastX} ${y - lastY}`;
    [lastX, lastY] = [x, y];
  }
  return path;
}

const MAJOR = new Set(["motorway", "trunk", "primary", "secondary", "tertiary"]);
const layers = [
  { name: "water", match: (tags) => tags.waterway || tags.natural === "coastline", stroke: "#bcd5e8", width: 5, tolerance: 1.5 },
  { name: "streets", match: (tags) => tags.highway && !MAJOR.has(tags.highway), stroke: "#d5d7dd", width: 1.3, tolerance: 2 },
  { name: "roads", match: (tags) => MAJOR.has(tags.highway), stroke: "#a9acb5", width: 2.6, tolerance: 1.5 },
];

await mkdir(OUT, { recursive: true });
let total = 0;
for (const layer of layers) {
  const d = elements
    .filter((way) => way.geometry?.length > 1 && layer.match(way.tags ?? {}))
    .map((way) => toPath(way, layer.tolerance))
    .join("");
  if (!d) throw new Error(`No ${layer.name} came back`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"><!-- © OpenStreetMap contributors, ODbL --><path fill="none" stroke="${layer.stroke}" stroke-width="${layer.width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
  await writeFile(new URL(`${layer.name}.svg`, OUT), svg);
  const size = gzipSync(svg).length;
  total += size;
  console.log(`${layer.name}.svg ${Math.round(size / 1024)} KB gzipped`);
}
console.log(`total ${Math.round(total / 1024)} KB gzipped, viewBox ${WIDTH} x ${HEIGHT}`);
