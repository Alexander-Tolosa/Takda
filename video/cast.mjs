// Records a page through Chrome's screencast at full device pixels, so phone clips stay sharp
// (Playwright's recordVideo records at CSS pixels and a low bitrate). Frames arrive only when the
// screen changes; rebuild.py holds each one until the next and writes a constant 30 fps MP4.
import { mkdir, writeFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

export const ROOT = new URL("..", import.meta.url).pathname;
export const SITE = "https://takda-iloilo.vercel.app";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function startCast(page, outFile, { width, height }) {
  const dir = path.join(ROOT, "footage/.frames", path.basename(outFile, ".mp4"));
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  const writes = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = path.join(dir, `${String(frames.length).padStart(6, "0")}.jpg`);
    frames.push({ file, t: metadata.timestamp });
    writes.push(writeFile(file, Buffer.from(data, "base64")));
    cdp.send("Page.screencastFrameAck", { sessionId }).catch((e) => console.warn(`Frame ack failed: ${e.message}`));
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  const started = Date.now() / 1000;
  return async function stop() {
    const ended = Date.now() / 1000;
    await cdp.send("Page.stopScreencast");
    await Promise.all(writes);
    if (frames.length === 0) throw new Error(`No frames for ${outFile}`);
    const lines = [];
    frames.forEach((f, i) => {
      const next = i + 1 < frames.length ? frames[i + 1].t : ended;
      lines.push(`file '${f.file}'`, `duration ${Math.max(next - f.t, 1 / 30).toFixed(4)}`);
    });
    lines.push(`file '${frames.at(-1).file}'`);
    const list = path.join(dir, "list.txt");
    await writeFile(list, lines.join("\n"));
    // Hold each frame for its real time at exactly 30 fps (ffmpeg's concat input stretches stills).
    execFileSync("python3", ["-I", path.join(ROOT, "video/rebuild.py"), path.basename(outFile, ".mp4"), outFile, String(width), String(height)]);
    return { frames: frames.length, seconds: +(ended - started).toFixed(1), firstFrameAt: frames[0].t - started };
  };
}

// Phone context: a Pixel-sized screen at 2x, so the footage is 824x1830.
export const PHONE = {
  viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
};
export const PHONE_PX = { width: 824, height: 1830 };
export const DESKTOP = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 };
export const DESKTOP_PX = { width: 1920, height: 1080 };

export function fakeCamera(name) {
  return ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream",
    `--use-file-for-fake-video-capture=${path.join(ROOT, "footage/cam", `${name}.y4m`)}`];
}

export async function centre(locator) {
  await locator.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
  await sleep(900);
}

export async function log(line) {
  const { appendFile } = await import("node:fs/promises");
  await appendFile(path.join(ROOT, "footage/CAPTURE_LOG.md"), line + "\n");
}
