// Resident files one drainage report in Calumpang on the live site, with the test camera.
// Runs once: footage/REPORT_ID is written before sending, so a second run refuses to file again
// even if the first one failed part way. The new id replaces the placeholder on success.
// `--dry` stops before "Send report" and files nothing.
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { ROOT, SITE, PHONE, PHONE_PX, fakeCamera, startCast, centre, sleep, log } from "./cast.mjs";

// A mistyped --dry must not fall through to a real filing.
const args = process.argv.slice(2);
if (args.some((a) => a !== "--dry")) throw new Error(`Unknown argument: ${args.join(" ")}. Use no argument, or --dry.`);
const dry = args.includes("--dry");
const idFile = path.join(ROOT, "footage/REPORT_ID");
if (!dry && existsSync(idFile)) throw new Error("footage/REPORT_ID exists: a report was already filed, or a run failed while sending. If it says pending, check the live board before deleting it. Not filing again.");

// Inside Calumpang, more than 1 km from every open report there.
const HERE = { latitude: 10.6838, longitude: 122.5372, accuracy: 8 };
const browser = await chromium.launch({ args: fakeCamera("before") });
const context = await browser.newContext({ ...PHONE, geolocation: HERE, permissions: ["geolocation", "camera"] });
const page = await context.newPage();
// Warm the cache (map tiles load late on a cold one), then record the second load.
await page.goto(`${SITE}/report`, { waitUntil: "networkidle" });
await page.goto("about:blank");
const stop = await startCast(page, dry ? "footage/dry-resident.mp4" : "footage/resident-file.mp4", PHONE_PX);
const t0 = Date.now();
await page.goto(`${SITE}/report`, { waitUntil: "networkidle" });
await sleep(1500);
const tile = page.locator("label.wo-tile", { hasText: "Drainage" });
await centre(tile);
const tCategory = Date.now();
await tile.click();
await sleep(1200);
const goes = page.getByText("This goes to Barangay Calumpang.");
await goes.waitFor({ timeout: 20000 });
await centre(page.locator(".leaflet-container"));
await sleep(1800);
await centre(goes);
await sleep(800);
await centre(page.getByRole("button", { name: "Take a photo" }));
await page.getByRole("button", { name: "Take a photo" }).click();
await page.getByRole("dialog", { name: "Camera" }).waitFor();
await sleep(2200);
await page.getByRole("button", { name: "Take the photo" }).click();
await sleep(1500);
await centre(page.locator("textarea#note"));
await page.locator("textarea#note").pressSequentially("Recorded with a test camera for the Takda demo video.", { delay: 35 });
await sleep(800);
const send = page.getByRole("button", { name: "Send report" });
await centre(send);
await sleep(600);
if (dry) {
  await page.screenshot({ path: path.join(ROOT, "footage/dry-before-send.png"), fullPage: true });
  console.log(JSON.stringify(await stop()));
  await browser.close();
  process.exit(0);
}
const tSubmit = Date.now();
await writeFile(idFile, `pending ${new Date(tSubmit).toISOString()}\n`);
await send.click();
await page.waitForURL(/\/report\/done\?id=/, { timeout: 30000 });
const url = new URL(page.url());
if (url.searchParams.get("merged")) {
  await stop();
  await browser.close();
  throw new Error(`Merged into ${url.searchParams.get("id")}: not our own report. Stopping.`);
}
const id = url.searchParams.get("id");
await writeFile(idFile, id + "\n");
await page.getByText("Report received").waitFor();
await sleep(3500);
const result = await stop();
await log(`| resident-file.mp4 | ${SITE}/report then /report/done?id=${id} | ${new Date(t0).toISOString()} | phone 412x915 @2x, test camera (footage/cam/before.png), geolocation ${HERE.latitude},${HERE.longitude} ±${HERE.accuracy} m | category tap to send: ${((tSubmit - tCategory) / 1000).toFixed(1)} s |`);
console.log(JSON.stringify({ id, ...result, categoryToSend: (tSubmit - tCategory) / 1000 }));
await browser.close();
