// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The proof section's example street, drawn with three.js: a pothole full of water that a crew
// patches as the visitor scrolls. Plain three.js, no React. It draws only when asked (render), so
// nothing runs while the page is still. Every shape is built here from code, so there are no model
// or image files to load or license. What each part does at a given scroll point comes from
// proofTimeline.ts.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ProofFrame } from "./proofTimeline";

/** The page's colour tokens, read from CSS so the scene follows DESIGN.md. */
export type SceneTokens = { tint: string; surface: string; line: string; soft: string; ink: string };

export type ProofScene = {
  render(frame: ProofFrame): void;
  resize(width: number, height: number): void;
  dispose(): void;
};

// Sunlight. Not a UI colour: a light source, kept slightly warm so the street reads as daytime.
const SUN = 0xfff1de;
// Rain water, in the same blue as the rivers on the city map (public/landing/water.svg).
const WATER = "#bcd5e8";

// A small seeded random, so the broken rim looks the same on every visit.
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The pothole's outline on the road (x across the road, z towards the viewer), slightly ragged.
function holeOutline(scale = 1): THREE.Vector2[] {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 1 + 0.16 * Math.sin(3 * a + 0.5) + 0.08 * Math.sin(7 * a + 1.3) + 0.04 * Math.sin(13 * a);
    // Shape y is world -z, because shapes are laid flat by turning them face up (see flat()).
    points.push(new THREE.Vector2(Math.cos(a) * r * 1.35 * scale, -Math.sin(a) * r * 0.95 * scale));
  }
  return points;
}

// Lays a shape or extrusion flat on the ground: shape x stays x, shape y becomes -z, and an
// extrusion's depth goes up. The top surface ends at y = 0.
function flat(geometry: THREE.BufferGeometry, depth = 0) {
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -depth, 0);
  return geometry;
}

// Fine grain for asphalt or concrete, drawn once into a canvas.
function grain(base: THREE.Color, spread: number, dots: number, seed: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("no 2d canvas");
  context.fillStyle = `#${base.getHexString()}`;
  context.fillRect(0, 0, size, size);
  const random = seeded(seed);
  for (let i = 0; i < dots; i++) {
    const shade = base.clone().offsetHSL(0, 0, (random() - 0.5) * spread);
    context.fillStyle = `#${shade.getHexString()}`;
    const r = 0.6 + random() * 1.8;
    context.beginPath();
    context.arc(random() * size, random() * size, r, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function createProofScene(canvas: HTMLCanvasElement, tokens: SceneTokens): ProofScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const colour = (value: string) => new THREE.Color(value);
  const tint = colour(tokens.tint);
  const surface = colour(tokens.surface);
  const ink = colour(tokens.ink);
  const soft = colour(tokens.soft);
  const line = colour(tokens.line);
  const asphalt = soft.clone().lerp(ink, 0.45);
  const concrete = line.clone().lerp(soft, 0.25);

  const scene = new THREE.Scene();
  scene.background = tint;
  // A soft studio reflection, so the water and the fresh asphalt shine instead of looking flat.
  const reflections = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = reflections.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.2;
  room.dispose();
  reflections.dispose();
  // The street fades into the page grey in the distance, like the city map above it.
  scene.fog = new THREE.Fog(tint, 11, 24);

  const camera = new THREE.PerspectiveCamera(30, 16 / 10, 0.1, 60);
  const target = new THREE.Vector3(0, -0.15, 0.2);

  scene.add(new THREE.HemisphereLight(surface, soft, 1.4));
  const sun = new THREE.DirectionalLight(SUN, 2.4);
  sun.position.set(-4, 7, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  // The road: a wide slab with the pothole cut through it. The cut's walls come from the extrusion.
  const roadDepth = 0.18;
  const roadShape = new THREE.Shape();
  roadShape.moveTo(-14, 2.6);
  roadShape.lineTo(14, 2.6);
  roadShape.lineTo(14, -9);
  roadShape.lineTo(-14, -9);
  roadShape.closePath();
  roadShape.holes.push(new THREE.Path(holeOutline()));
  const roadTexture = keep(grain(asphalt, 0.07, 7000, 7));
  roadTexture.repeat.set(0.25, 0.25);
  const road = new THREE.Mesh(
    keep(flat(new THREE.ExtrudeGeometry(roadShape, { depth: roadDepth, bevelEnabled: false, curveSegments: 4 }), roadDepth)),
    [
      keep(new THREE.MeshStandardMaterial({ map: roadTexture, roughness: 0.92 })),
      // The cut's walls are in shade: no studio reflection, or they glow white.
      keep(new THREE.MeshStandardMaterial({ color: asphalt.clone().offsetHSL(0, 0, -0.14), roughness: 1, envMapIntensity: 0, side: THREE.DoubleSide })),
    ],
  );
  road.receiveShadow = true;
  road.castShadow = true;
  scene.add(road);

  // Lane markings, worn white dashes along the road.
  const markMaterial = keep(new THREE.MeshStandardMaterial({ color: surface, roughness: 0.8 }));
  const markGeometry = keep(new THREE.BoxGeometry(1.6, 0.012, 0.16));
  for (let x = -12; x <= 12; x += 3) {
    const mark = new THREE.Mesh(markGeometry, markMaterial);
    mark.position.set(x, 0.006, 2.05);
    mark.receiveShadow = true;
    scene.add(mark);
  }

  // Curb and sidewalk behind the road, in concrete with paving seams.
  const sidewalkTexture = keep(grain(concrete, 0.08, 5000, 11));
  sidewalkTexture.repeat.set(4, 1);
  const sidewalkMaterial = keep(new THREE.MeshStandardMaterial({ map: sidewalkTexture, roughness: 0.95 }));
  const sidewalk = new THREE.Mesh(keep(new THREE.BoxGeometry(28, 0.2, 3)), sidewalkMaterial);
  sidewalk.position.set(0, 0.1, -2.6 - 1.5);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);
  const curb = new THREE.Mesh(keep(new THREE.BoxGeometry(28, 0.24, 0.22)), keep(new THREE.MeshStandardMaterial({ color: concrete.clone().offsetHSL(0, 0, 0.06), roughness: 0.85 })));
  curb.position.set(0, 0.12, -2.6);
  curb.castShadow = true;
  curb.receiveShadow = true;
  scene.add(curb);
  const seamMaterial = keep(new THREE.MeshBasicMaterial({ color: concrete.clone().offsetHSL(0, 0, -0.12) }));
  const seamGeometry = keep(new THREE.BoxGeometry(0.03, 0.005, 3));
  for (let x = -13; x <= 13; x += 1.6) {
    const seam = new THREE.Mesh(seamGeometry, seamMaterial);
    seam.position.set(x, 0.203, -4.1);
    scene.add(seam);
  }

  // The bottom of the hole: loose gravel, darker than the road.
  const floorTexture = keep(grain(asphalt.clone().lerp(soft, 0.3).offsetHSL(0.03, 0.05, -0.04), 0.25, 7000, 3));
  const floor = new THREE.Mesh(keep(flat(new THREE.ShapeGeometry(new THREE.Shape(holeOutline(1.02))))), // Both sides: a flat shape's front face depends on its outline's winding, and only the top is ever seen.
    keep(new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 1, envMapIntensity: 0, side: THREE.DoubleSide })));
  floor.position.y = -roadDepth + 0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  // Standing water: a glossy, see-through sheet that drains away.
  const waterMaterial = keep(
    new THREE.MeshStandardMaterial({ color: soft.clone().lerp(colour(WATER), 0.4).offsetHSL(0, 0, -0.12), roughness: 0.03, metalness: 0.15, transparent: true, opacity: 0.78 }),
  );
  const water = new THREE.Mesh(keep(flat(new THREE.ShapeGeometry(new THREE.Shape(holeOutline(0.9))))), waterMaterial);
  scene.add(water);

  // Broken chunks of road around and inside the rim.
  const random = seeded(42);
  const chunkMaterial = keep(new THREE.MeshStandardMaterial({ color: asphalt.clone().offsetHSL(0, 0, 0.02), roughness: 0.95, flatShading: true, envMapIntensity: 0.4 }));
  const chunks: { mesh: THREE.Mesh; y: number; scale: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const a = random() * Math.PI * 2;
    const r = 0.65 + random() * 0.55;
    const size = 0.08 + random() * 0.2;
    const mesh = new THREE.Mesh(keep(new THREE.DodecahedronGeometry(size, 0)), chunkMaterial);
    const y = r > 1 ? size * 0.35 : -roadDepth + size * 0.6;
    mesh.position.set(Math.cos(a) * r * 1.35, y, Math.sin(a) * r * 0.95);
    mesh.rotation.set(random() * 3, random() * 3, random() * 3);
    mesh.scale.set(1.3, 0.55, 1);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    chunks.push({ mesh, y, scale: 1 });
  }

  // The patch: fresh asphalt that rises out of the hole until it sits just proud of the road.
  const patchDepth = roadDepth + 0.02;
  const patchMaterial = keep(new THREE.MeshStandardMaterial({ map: keep(grain(ink.clone().lerp(asphalt, 0.35), 0.08, 6000, 23)), roughness: 0.3 }));
  const patch = new THREE.Mesh(keep(flat(new THREE.ExtrudeGeometry(new THREE.Shape(holeOutline(1.04)), { depth: patchDepth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2 }), patchDepth)), patchMaterial);
  patch.receiveShadow = true;
  patch.castShadow = true;
  scene.add(patch);
  const sealShape = new THREE.Shape(holeOutline(1.1));
  sealShape.holes.push(new THREE.Path(holeOutline(1.03)));
  const sealMaterial = keep(new THREE.MeshStandardMaterial({ color: ink, roughness: 0.25, transparent: true, opacity: 0 }));
  const seal = new THREE.Mesh(keep(flat(new THREE.ShapeGeometry(sealShape))), sealMaterial);
  seal.position.y = 0.004;
  scene.add(seal);

  // A hand roller: a steel drum on a frame with a long handle.
  const roller = new THREE.Group();
  const steel = keep(new THREE.MeshStandardMaterial({ color: soft.clone().lerp(surface, 0.35), roughness: 0.35, metalness: 0.7 }));
  const frameMaterial = keep(new THREE.MeshStandardMaterial({ color: ink, roughness: 0.6 }));
  const drum = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.3, 0.3, 1.5, 32)), steel);
  drum.rotation.x = Math.PI / 2;
  drum.position.y = 0.3;
  drum.castShadow = true;
  const handleLength = 2.1;
  const lean = (50 * Math.PI) / 180;
  const back = new THREE.Vector3(-Math.cos(lean), Math.sin(lean), 0);
  const handle = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.035, 0.035, handleLength, 8)), frameMaterial);
  handle.position.copy(back.clone().multiplyScalar(handleLength / 2)).add(new THREE.Vector3(0, 0.3, 0));
  handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), back);
  handle.castShadow = true;
  const grip = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8)), frameMaterial);
  grip.rotation.x = Math.PI / 2;
  grip.position.copy(back.clone().multiplyScalar(handleLength)).add(new THREE.Vector3(0, 0.3, 0));
  const axle = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 12)), frameMaterial);
  axle.rotation.x = Math.PI / 2;
  axle.position.y = 0.3;
  roller.add(drum, axle, handle, grip);
  scene.add(roller);

  // Two traffic cones, in ink with a white band, set down by the crew.
  const cones: { group: THREE.Group; x: number; z: number }[] = [];
  const coneMaterial = keep(new THREE.MeshStandardMaterial({ color: ink, roughness: 0.55 }));
  const bandMaterial = keep(new THREE.MeshStandardMaterial({ color: surface, roughness: 0.4 }));
  for (const [x, z] of [
    [-2.35, 0.7],
    [2.2, -1.35],
  ] as const) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(keep(new THREE.ConeGeometry(0.24, 0.72, 24)), coneMaterial);
    body.position.y = 0.4;
    const band = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.135, 0.165, 0.12, 24)), bandMaterial);
    band.position.y = 0.42;
    const base = new THREE.Mesh(keep(new THREE.BoxGeometry(0.56, 0.05, 0.56)), coneMaterial);
    base.position.y = 0.025;
    for (const part of [body, band, base]) {
      part.castShadow = true;
      group.add(part);
    }
    scene.add(group);
    cones.push({ group, x, z });
  }

  function frameCamera(aspect: number) {
    camera.aspect = aspect;
    // A narrow frame pulls back so the whole hole and both cones stay in view.
    const distance = aspect < 1 ? 9.5 : aspect < 1.4 ? 7.4 : 6.2;
    camera.position.set(target.x + distance * 0.42, target.y + distance * 0.5, target.z + distance * 0.76);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }

  let lastWidth = 0;
  let lastHeight = 0;

  return {
    resize(width, height) {
      if (width < 1 || height < 1 || (width === lastWidth && height === lastHeight)) return;
      lastWidth = width;
      lastHeight = height;
      renderer.setSize(width, height, false);
      frameCamera(width / height);
    },

    render(frame) {
      // Water drains down to the floor and fades.
      water.position.y = -roadDepth + 0.02 + 0.09 * frame.water;
      water.visible = frame.water > 0.01;
      waterMaterial.opacity = 0.78 * frame.water;

      for (const chunk of chunks) {
        chunk.mesh.position.y = chunk.y - (1 - frame.chunks) * 0.45;
        chunk.mesh.visible = frame.chunks > 0.01;
      }

      patch.position.y = -patchDepth + 0.012 + (patchDepth - 0.002) * frame.patch;
      patch.visible = frame.patch > 0.001;
      patchMaterial.roughness = 0.88 - 0.6 * frame.gloss;
      seal.visible = frame.patch > 0.98;
      sealMaterial.opacity = Math.min(1, Math.max(0, (frame.patch - 0.98) / 0.02));

      roller.visible = frame.roller > 0 && frame.roller < 1;
      const travel = -2.6 + 5.2 * frame.roller;
      roller.position.set(travel, 0, 0);
      drum.rotation.y = -travel / 0.3;

      for (const cone of cones) {
        cone.group.visible = frame.cones > 0.001;
        cone.group.position.set(cone.x, (1 - frame.cones) * 3.5, cone.z);
      }

      renderer.render(scene, camera);
    },

    dispose() {
      for (const item of disposables) item.dispose();
      renderer.dispose();
    },
  };
}
