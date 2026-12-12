// Records the live public board at 1920x1080. `node record-board.mjs <name> <seconds> [--pick]`
// --pick loads /board and chooses Calumpang in the barangay filter on camera; otherwise it loads
// the Calumpang board directly. Warm load first, so the map tiles are cached for the recorded one.
import { chromium } from "playwright";
import { SITE, DESKTOP, DESKTOP_PX, startCast, sleep, log } from "./cast.mjs";
const [name, seconds = "15"] = process.argv.slice(2);
const pick = process.argv.includes("--pick");
const CALUMPANG = `${SITE}/board?barangay=b1a00000-0000-4000-8000-000000000001`;
const browser = await chromium.launch();
const page = await browser.newPage(DESKTOP);
await page.goto(CALUMPANG, { waitUntil: "networkidle" });
await page.goto(`${SITE}/board`, { waitUntil: "networkidle" });
await page.goto("about:blank");
const stop = await startCast(page, `footage/desktop/${name}.mp4`, DESKTOP_PX);
const t0 = new Date();
if (pick) {
  await page.goto(`${SITE}/board`, { waitUntil: "networkidle" });
  await sleep(2500);
  await page.locator("select#barangay").selectOption({ label: "Calumpang" });
  await page.waitForURL(/barangay=/);
  await page.waitForLoadState("networkidle");
} else {
  await page.goto(CALUMPANG, { waitUntil: "networkidle" });
}
await sleep(Number(seconds) * 1000);
const r = await stop();
await log(`| desktop/${name}.mp4 | ${pick ? SITE + "/board, then Calumpang filter" : CALUMPANG} | ${t0.toISOString()} | 1920x1080 Chromium | ${r.seconds} s |`);
console.log(JSON.stringify(r));
await browser.close();
