// Writes the backup demo: one sub-composition per row of the storyboard, and index.html that
// places them. Times inside a scene are seconds from the scene's own start.
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync(new URL("compositions/", import.meta.url), { recursive: true });

const CORNER = `<p class="corner">Recorded on takda-iloilo.vercel.app · Dec 10, 2026 · sample data</p>`;
const CAL = "/board?barangay=b1a00000-0000-4000-8000-000000000001";
const bar = (url) => `<div class="bar"><span class="dots"><i></i><i></i><i></i></span><div class="url" data-layout-ignore>${url}</div></div>`;
const host = (path) => `takda-iloilo.vercel.app<b>${path}</b>`;
const video = (id, src, dur, media, extra = "") =>
  `<video id="${id}" src="../assets/clips/${src}" data-start="0" data-duration="${dur}" data-media-start="${media}" muted playsinline${extra}></video>`;
const desk = (cam, vid, rings = "", url, box = { left: 192, top: 40, width: 1536, height: 864 }) =>
  `<div class="desk" style="left:${box.left}px;top:${box.top}px;width:${box.width}px">${bar(url)}
    <div class="view" style="height:${box.height}px"><div class="cam" id="${cam}">${vid}${rings}</div><p class="credit" id="cr" data-layout-ignore>Leaflet · © OpenStreetMap contributors</p></div></div>`;
const phone = (id, vid, left = 751) =>
  `<div class="phone" id="${id}" style="left:${left}px;top:40px"><div class="screen"><div class="zoom" id="z${id}">${vid}</div></div></div>`;
const ring = (id, l, t, w, h, r = 14) => `<div class="ring" id="${id}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;border-radius:${r}px"></div>`;

const scenes = [
  { id: "title", start: 0, dur: 6, bg: "#0b0b0d", hold: true, html: `
    <div class="card" style="color:#fff">
      <img src="../assets/logo/takda-horizontal-white.svg" alt="Takda" style="width:420px" />
      <h1 style="font-size:64px;line-height:1.15;max-width:1300px">Every report gets a clock. The clock stops only with proof.</h1>
      <p class="num" style="font-size:120px;font-weight:700;line-height:1">0d 00h 00m</p>
      <p style="font-size:32px;font-weight:500;color:var(--line)">takda-iloilo.vercel.app</p>
    </div>
    <p class="label" id="l" style="color:#fff">Recorded on the live site</p>
    <p class="corner" style="color:var(--line)">Recorded on takda-iloilo.vercel.app · Dec 10, 2026 · sample data</p>`,
    js: `showLabel(tl, "#l", 0.4);` },

  { id: "board-before", start: 6, dur: 11, html: desk("c", video("v", "board-before.mp4", 11, 2.5), "",
      `<span id="u1">${host("/board")}</span><span id="u2" style="display:none">${host(CAL)}</span>`) +
    `<p class="label" id="l">Three reports waiting in Calumpang</p>${CORNER}`,
    // The URL bar follows the page: the Calumpang filter applies at media 5.5 s, scene 3.0 s.
    js: `tl.set("#c", WIDE, 0);
      tl.set("#u1", { display: "none" }, 3.0); tl.set("#u2", { display: "inline" }, 3.0);
      showLabel(tl, "#l", 3.6); tl.to("#c", { ...D(700, 560, 0.88), duration: 7, ease: "none" }, 4); tl.to("#cr", { opacity: 1, duration: 0.3 }, 4);` },

  { id: "resident", start: 17, dur: 27, html: phone("p", video("v", "resident-file.mp4", 27, 0.7)) +
    `<p class="tags" id="t"><span class="tag">No account</span><span class="tag">Test camera and location</span></p><p class="label" id="l">A resident files a report</p>${CORNER}`,
    // Live camera open at media 11.8–15.0 s; "Report received" with its running clock from media 23 s.
    js: `tl.set("#zp", { scale: 1, transformOrigin: "50% 50%" }, 0); showLabel(tl, "#l", 0.3); showLabel(tl, "#t", 0.5);
      tl.to("#zp", { scale: 1.35, duration: 0.6, ease: EASE }, 11.1);
      tl.to("#zp", { scale: 1, duration: 0.6, ease: EASE }, 14.6);
      tl.set("#zp", { transformOrigin: "8% 33%" }, 15.3);
      tl.to("#zp", { scale: 1.45, duration: 1.2, ease: EASE }, 22.8);` },

  { id: "board-received", start: 44, dur: 20, html: desk("c", video("v", "board-received.mp4", 20, 0.4),
      ring("r1", 12, 718, 392, 78) + ring("r2", 890, 838, 108, 48, 24), host(CAL)) +
    `<p class="label" id="l">Received · the clock is running</p>${CORNER}`,
    js: `tl.set("#c", WIDE, 0); showLabel(tl, "#l", 0.3);
      tl.to("#c", { ...D(520, 780, 1.16), duration: 3, ease: EASE }, 1.5); tl.to("#cr", { opacity: 1, duration: 0.3 }, 1.5);
      showRing(tl, "#r1", 4.6); showRing(tl, "#r2", 5.4);` },

  { id: "hero", start: 64, dur: 30, html: desk("c", video("v", "hero.mp4", 30, 1.5),
      ring("r1", 404, 236, 252, 126) + ring("rb", 396, 543, 319, 281) + ring("ra", 719, 543, 319, 281), host("/reports/5d82a821-127b-440a-8a0c-5ab34a3b01fb")) +
    `<p class="label" id="l">Proof closes it</p>${CORNER}`,
    js: `tl.set("#c", WIDE, 0); showLabel(tl, "#l", 0.3);
      tl.to("#c", { ...D(555, 683, 1.16), duration: 2, ease: EASE }, 4.5); tl.to("#cr", { opacity: 1, duration: 0.3 }, 4.5);
      showRing(tl, "#rb", 6.6); tl.to("#rb", { opacity: 0, duration: 0.3 }, 12.3); showRing(tl, "#ra", 14.2); tl.to("#ra", { opacity: 0, duration: 0.3 }, 19.3);
      tl.to("#c", { ...D(879, 683, 1.16), duration: 1.6, ease: EASE }, 12.5);
      tl.to("#c", { ...D(560, 300, 1.16), duration: 2, ease: EASE }, 19.5);
      showRing(tl, "#r1", 21.8);` },

  { id: "acknowledge", start: 94, dur: 19.8, html: phone("p", video("vp", "staff-acknowledge.mp4", 19.8, 6), 192) +
    desk("c", video("v", "board-ack.mp4", 19.8, 6), ring("r1", 12, 718, 392, 78), host("/board?barangay=b1a00000-…"),
      { left: 700, top: 183, width: 1028, height: 578 }) +
    `<p class="tags" id="t" style="left:700px;top:836px"><span class="tag">Test camera and location</span></p><p class="label" id="l">Staff acknowledge it</p>${CORNER}`,
    // Both clips were recorded at the same time. The board shows Acknowledged from media 17.3 s.
    js: `tl.set("#c", view(1028, 578, 540, 700, 0.95), 0); showLabel(tl, "#l", 0.3); showLabel(tl, "#t", 0.5); tl.set("#cr", { opacity: 1 }, 0); showRing(tl, "#r1", 11.5);` },

  { id: "close", start: 113.8, dur: 21.9, html: phone("p", video("v", "staff-close.mp4", 21.9, 7)) +
    `<p class="tags" id="t"><span class="tag">Test camera and location</span></p><p class="label" id="l">Fixed is a photo</p>${CORNER}`,
    // Camera open at media 15.5–17.8 s; "Closed with proof" from media 25 s.
    js: `tl.set("#zp", { scale: 1, transformOrigin: "10% 50%" }, 0); showLabel(tl, "#l", 0.3); showLabel(tl, "#t", 0.5);
      tl.to("#zp", { scale: 1.35, duration: 0.6, ease: EASE }, 8.4);
      tl.to("#zp", { scale: 1, duration: 0.6, ease: EASE }, 11.2);
      tl.set("#zp", { transformOrigin: "8% 56%" }, 11.9);
      tl.to("#zp", { scale: 1.45, duration: 1.2, ease: EASE }, 18.4);` },

  { id: "board-fixed", start: 135.7, dur: 14.3, html: desk("c", video("v", "board-close.mp4", 14.3, 23),
      ring("r1", 12, 756, 392, 70) + ring("r2", 890, 838, 108, 48, 24), host(CAL)) +
    `<p class="label" id="l" style="opacity:1">Fixed is a photo</p>${CORNER}`,
    // The board shows Fixed from media 27.0 s, scene 4.0 s.
    js: `tl.set("#c", WIDE, 0); tl.to("#c", { ...D(520, 780, 1.16), duration: 3, ease: EASE }, 0.3); tl.to("#cr", { opacity: 1, duration: 0.3 }, 0.3);
      showRing(tl, "#r1", 4.3); showRing(tl, "#r2", 5.1);` },

  { id: "end", start: 150, dur: 10, bg: "#ffffff", hold: true, html: `
    <div class="card" style="flex-direction:row;align-items:center;justify-content:space-between">
      <div style="display:flex;flex-direction:column;gap:40px">
        <img src="../assets/logo/takda-horizontal.svg" alt="Takda" style="width:420px" />
        <h2 style="font-size:64px;line-height:1.15;max-width:980px">Every report gets a clock. The clock stops only with proof.</h2>
        <p style="font-size:36px;font-weight:500;color:var(--soft)">takda-iloilo.vercel.app</p>
      </div>
      <img src="../assets/qr.svg" alt="QR code to takda-iloilo.vercel.app" style="width:320px;height:320px" />
    </div>
    <p class="label" id="l">Every report gets a clock</p>${CORNER}`,
    js: `showLabel(tl, "#l", 0.4);` },
];

for (const s of scenes) {
  writeFileSync(new URL(`compositions/${s.id}.html`, import.meta.url), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script src="../assets/js/gsap.min.js"></script>
    <script src="../assets/brand.js"></script>
    <link rel="stylesheet" href="../assets/brand.css" />
    <style>#root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #f3f4f5; font-family: "Figtree", sans-serif; color: #0b0b0d; }</style>
  </head>
  <body>
    <div id="root" data-composition-id="${s.id}" data-start="0" data-duration="${s.dur}" data-width="1920" data-height="1080"${s.hold ? ' data-hold="still card"' : ""}${s.bg ? ` style="background:${s.bg}"` : ""}>
      ${s.html}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      ${s.js}
      window.__timelines = window.__timelines || {};
      window.__timelines["${s.id}"] = tl;
    </script>
  </body>
</html>
`);
}

writeFileSync(new URL("index.html", import.meta.url), `<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>Takda backup demo</title>
    <!-- Backup video for Takda's live demo. Every frame of the app is a real recording of
         takda-iloilo.vercel.app (footage/CAPTURE_LOG.md). Built by build.mjs: edit that, not this. -->
    <script src="assets/js/gsap.min.js"></script>
    <style>html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #f3f4f5; }</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="160" data-width="1920" data-height="1080">
${scenes.map((s) => `      <div id="m-${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur}"></div>`).join("\n")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log("wrote", scenes.length, "scenes");
