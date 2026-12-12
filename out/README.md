# Takda demo videos

## Files

| File | What it is |
| --- | --- |
| `takda-demo-backup.mp4` | The backup for the live demo. 2:40, 1920×1080, 30 fps, H.264 High, yuv420p, silent, faststart, about 62 MB. |
| `takda-demo-backup-poster.png` | The title card (frame at 0:03), for a player's poster image. |

There is no teaser yet. It needs the `/brag` plugin, which isn't installed.

## What Theodore says when he plays it

> "Here's the same loop, recorded earlier."

Say "earlier", not "this morning": it was recorded on Dec 10, 2026.

## How it was made, and what is real

Every frame of the app is a real Playwright Chromium recording of https://takda-iloilo.vercel.app. There are no DOM edits, no injected CSS and no mocked data. Overlays (labels, rings, zooms) only point at what the footage shows.

Two things were simulated, and the video says so on screen (a "Test camera and location" tag):
- **Camera:** Chromium's fake camera, fed with `footage/cam/before.png` and `after.png`. Both images say "Test camera".
- **Location:** a fixed Playwright geolocation inside Calumpang.

The filed report is real and stays on the live board as Fixed: Drainage, Calumpang, id `3c574606-4a88-4ebb-9fa4-60798b8d96a5`. Its note reads "Recorded with a test camera for the Takda demo video."

Recordings and build inputs are not in git. **Keep a backup of `footage/` and `out/`.** `build.mjs` fits only the Dec 10 take (trim points, ring positions, the date and "Three reports waiting"), so rebuild from those original clips. A new take needs `build.mjs` re-timed, or it renders wrong without any error.

Needs Node, FFmpeg and Python 3, on macOS or Linux. On a fresh clone, run `cd video && npm ci && npx playwright install chromium`, create `video/backup/assets/{clips,js,fonts}`, then copy:
- the clips into `video/backup/assets/clips/`
- `video/node_modules/gsap/dist/gsap.min.js` into `video/backup/assets/js/`
- the Figtree 500 and 700 latin `.woff2` files from `video/node_modules/@fontsource/figtree/files/` into `video/backup/assets/fonts/`

After copying `gsap.min.js`, local `npm run lint` fails on it. CI is not affected.

The recording scripts also need folders and camera files that are not in git. From the repo root, before recording:

```bash
mkdir -p footage/desktop footage/cam
(cd video && node make-cam-frames.mjs)
for n in before after; do ffmpeg -loop 1 -framerate 15 -i footage/cam/$n.png -frames:v 15 -pix_fmt yuv420p footage/cam/$n.y4m; done
```

## Where every clip came from

Full log, with URLs, start times and devices: `footage/CAPTURE_LOG.md`.

| Time | Source (in → out, seconds) | Capture |
| --- | --- | --- |
| 0:00–0:06 | Title card | — |
| 0:06–0:17 | `footage/desktop/board-before.mp4` 2.5 → 13.5 | `/board`, then the Calumpang filter chosen on camera |
| 0:17–0:44 | `footage/resident-file.mp4` 0.7 → 27.7 | `/report` on a 412×915 phone viewport, test camera |
| 0:44–1:04 | `footage/desktop/board-received.mp4` 0.4 → 20.4 | Calumpang board with the new report Received |
| 1:04–1:34 | `footage/desktop/hero.mp4` 1.5 → 31.5 | `/reports/5d82a821-127b-440a-8a0c-5ab34a3b01fb`, a seeded pothole fixed after 6d 06h |
| 1:34–1:53.8 | `footage/staff-acknowledge.mp4` and `footage/desktop/board-ack.mp4`, both 6.0 → 25.8 | Recorded at the same time. The board shows Acknowledged after its real reload. |
| 1:53.8–2:15.7 | `footage/staff-close.mp4` 7.0 → 28.9 | Staff close as barangay@takda.test, test camera |
| 2:15.7–2:30 | `footage/desktop/board-close.mp4` 23.0 → 37.3 | Calumpang board, report Fixed with its clock stopped |
| 2:30–2:40 | End card | QR code to the live site |

## Rebuild

- **Footage:** `video/record-*.mjs`. `record-file.mjs` refuses to file a second report while `footage/REPORT_ID` exists, and the committed one points at a report that is already Fixed. A full re-record means deleting it, which **files a new real report on the live site**. If a run fails after "Send report", check the live board before running it again: the report may already be filed.
  Order, from `video/`: `node record-board.mjs board-before 15 --pick`, `node record-file.mjs`, `node record-board.mjs board-received 20`, `node record-staff.mjs ack`, `node record-staff.mjs close`, `node record-hero.mjs`. Check the board yourself after `close`: the script does not confirm it worked.
- **Video:** `cd video/backup && node build.mjs && npx hyperframes check && npx hyperframes render -o ../../out/render-raw.mp4 -q delivery --video-frame-format png`
- **Faststart remux:** `ffmpeg -i out/render-raw.mp4 -c copy -an -movflags +faststart out/takda-demo-backup.mp4`

Credits: map © OpenStreetMap contributors, map by Leaflet (shown in the footage), font Figtree (SIL OFL), icons Lucide.
