// Records the long-running fixed report: clock, before and after photos, with real scrolling.
import { chromium } from "playwright";
import { SITE, DESKTOP, DESKTOP_PX, startCast, sleep, log } from "./cast.mjs";
const HERO = `${SITE}/reports/5d82a821-127b-440a-8a0c-5ab34a3b01fb`;
const browser = await chromium.launch();
const page = await browser.newPage(DESKTOP);
await page.goto(HERO, { waitUntil: "networkidle" });
await page.goto("about:blank");
const stop = await startCast(page, "footage/desktop/hero.mp4", DESKTOP_PX);
const t0 = new Date();
await page.goto(HERO, { waitUntil: "networkidle" });
await sleep(9000);
await page.mouse.move(900, 600);
for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await sleep(120); }
await sleep(11000);
for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -60); await sleep(120); }
await sleep(10000);
const r = await stop();
await log(`| desktop/hero.mp4 | ${HERO} | ${t0.toISOString()} | 1920x1080 Chromium | seeded sample report, fixed 6d 06h after filing; ${r.seconds} s |`);
console.log(JSON.stringify(r));
await browser.close();
